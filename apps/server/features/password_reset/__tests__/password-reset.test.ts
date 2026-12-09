import { describe, expect, it, vi } from "vitest";
import { makePasswordReset, type PasswordResetPorts } from "../application/password-reset";
import { ACCOUNT_MAX_REQUESTS, IP_MAX_REQUESTS, IP_WINDOW_MS, REQUEST_MESSAGE, TOKEN_TTL_MS } from "../domain/reset";

const now = Date.parse("2026-01-01T00:00:00Z");
const address = "203.0.113.42";
const previous = { tokenHash: "previous-hash", expiresAt: null, requestedAt: new Date(now - 1000).toISOString(), requestCount: 1 };

function fixture() {
  const save = vi.fn().mockResolvedValue(undefined);
  const replacePassword = vi.fn().mockResolvedValue(undefined);
  const io = {
    pendingByEmail: vi.fn().mockResolvedValue({ state: previous, language: "es", save }),
    targetByHash: vi.fn().mockResolvedValue({ expiresAt: new Date(now + 1000).toISOString(), replacePassword }),
    generateToken: vi.fn().mockReturnValue("ephemeral-fixture"),
    hashToken: vi.fn().mockReturnValue("fixture-hash"),
    hashPassword: vi.fn().mockResolvedValue("new-password-hash"),
    applyIpLimit: vi.fn().mockReturnValue(true),
    sendMail: vi.fn().mockResolvedValue(undefined),
    reportMailFailure: vi.fn(),
    emailIsValid: vi.fn().mockReturnValue(true),
    passwordIssues: vi.fn().mockReturnValue({ valid: true, errors: {} }),
    now: () => now,
  } satisfies PasswordResetPorts;
  return { save, replacePassword, io, reset: makePasswordReset(io) };
}

describe("password reset workflow", () => {
  it("does not distinguish bad, unknown, or IP/account limited requests in its reply", async () => {
    const { reset, io, save } = fixture();
    io.applyIpLimit.mockReturnValueOnce(false);
    io.emailIsValid.mockReturnValueOnce(true).mockReturnValueOnce(false);
    io.pendingByEmail.mockResolvedValueOnce(null).mockResolvedValueOnce({
      state: { ...previous, requestCount: ACCOUNT_MAX_REQUESTS }, save,
    });
    for (let i = 0; i < 4; i++) {
      await expect(reset.request("hidden@example.test", address)).resolves.toEqual({ success: true, message: REQUEST_MESSAGE });
    }
    expect(io.applyIpLimit).toHaveBeenCalledWith(`password-reset-ip:${address}`, IP_WINDOW_MS, IP_MAX_REQUESTS);
    expect(io.pendingByEmail).toHaveBeenCalledTimes(2);
    expect(io.sendMail).not.toHaveBeenCalled();
    expect(save).not.toHaveBeenCalled();
  });

  it("stores a hash before delivery and restores the original state when delivery fails", async () => {
    const { reset, io, save } = fixture();
    io.sendMail.mockRejectedValueOnce(new Error("fake delivery failure"));
    await expect(reset.request("  Reader@Example.test  ", address)).resolves.toEqual({ success: true, message: REQUEST_MESSAGE });
    expect(io.pendingByEmail).toHaveBeenCalledWith("reader@example.test");
    expect(save).toHaveBeenNthCalledWith(1, {
      tokenHash: "fixture-hash",
      expiresAt: new Date(now + TOKEN_TTL_MS).toISOString(),
      requestedAt: new Date(now).toISOString(),
      requestCount: 2,
    });
    expect(io.sendMail).toHaveBeenCalledExactlyOnceWith("reader@example.test", "ephemeral-fixture", "es");
    expect(save.mock.invocationCallOrder[0]).toBeLessThan(io.sendMail.mock.invocationCallOrder[0]);
    expect(save).toHaveBeenNthCalledWith(2, previous);
    expect(io.reportMailFailure).toHaveBeenCalledOnce();
  });

  it("preserves mismatch and expiry errors, and changes the password only for a valid token", async () => {
    const { reset, io, replacePassword } = fixture();
    await expect(reset.complete("fixture", "password", "different")).rejects.toMatchObject({
      message: "Passwords do not match.", fields: { confirmPassword: "Passwords must match!" },
    });
    expect(io.targetByHash).not.toHaveBeenCalled();
    io.targetByHash.mockResolvedValueOnce({ expiresAt: new Date(now - 1000).toISOString(), replacePassword });
    await expect(reset.complete("fixture", "password", "password")).rejects.toMatchObject({
      message: "Reset link is invalid or expired.", fields: { token: "Reset link is invalid or expired." },
    });
    expect(replacePassword).not.toHaveBeenCalled();
    await expect(reset.complete("fixture", "password", "password")).resolves.toMatchObject({ success: true });
    expect(replacePassword).toHaveBeenCalledExactlyOnceWith("new-password-hash");
    expect(io.targetByHash).toHaveBeenLastCalledWith("fixture-hash");
  });
});
