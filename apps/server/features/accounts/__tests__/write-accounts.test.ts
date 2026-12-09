import { describe, expect, it, vi } from "vitest";
import { makeAccountWrites, type AccountWrites } from "../application/write-accounts";
import { requireLanguage } from "../domain/failure";

const actor = {
  id: "authenticated-id", username: "reader", email: "reader@example.test",
  createdAt: "2026-01-01", profilePicture: "ade", preferredLanguage: "en",
};

function fixture() {
  const save = vi.fn();
  const draft = { ...actor, password: "fixture-hash", save };
  save.mockImplementation(async () => ({
    ...actor, username: draft.username, preferredLanguage: draft.preferredLanguage,
  }));
  const repository = {
    findByUsername: vi.fn().mockResolvedValue({ account: actor, password: "fixture-hash" }),
    findByEmail: vi.fn().mockResolvedValue(null),
    editableById: vi.fn().mockResolvedValue(draft),
    create: vi.fn().mockResolvedValue(actor),
  } satisfies AccountWrites;
  const compare = vi.fn().mockResolvedValue(true);
  const hash = vi.fn().mockResolvedValue("replacement-hash");
  const sign = vi.fn().mockReturnValue("signed-fixture");
  const io = { ...repository, compare, hash, sign, now: () => actor.createdAt };
  return { repository, save, sign, compare, hash, writes: makeAccountWrites(io) };
}

describe("account write use cases", () => {
  it("never returns a password hash or issues a token on failed credentials", async () => {
    const { writes, compare, sign } = fixture();
    compare.mockResolvedValueOnce(false);
    await expect(writes.login({ username: "reader", password: "fixture-pass" })).rejects.toMatchObject({
      message: "Wrong credentials.", fields: { general: "Wrong credentials." },
    });
    expect(sign).not.toHaveBeenCalled();
    const loggedIn = await writes.login({ username: "reader", password: "fixture-pass" });
    expect(loggedIn).toEqual({ ...actor, token: "signed-fixture" });
    expect(loggedIn).not.toHaveProperty("password");
    expect(sign).toHaveBeenCalledExactlyOnceWith(actor);
  });

  it("edits the verified ID rather than a supplied old username, and saves only valid edits", async () => {
    const { writes, repository, save, compare } = fixture();
    repository.findByUsername.mockResolvedValue(null);
    compare.mockResolvedValueOnce(false);
    const input = { oldUsername: "another-account", newUsername: "new-name", oldPassword: "fixture-pass" };
    await expect(writes.updateUser(actor.id, input)).rejects.toMatchObject({ fields: { password: "Wrong credentials." } });
    expect(save).not.toHaveBeenCalled();
    await expect(writes.updateUser(actor.id, input)).resolves.toMatchObject({ id: actor.id, username: "new-name" });
    expect(repository.editableById.mock.calls.map(([id]) => id)).toEqual([actor.id, actor.id]);
    expect(save).toHaveBeenCalledOnce();
  });

  it("accepts the existing locale allowlist and persists supported changes without signing a token", async () => {
    const { writes, repository, sign, save } = fixture();
    expect(() => requireLanguage("fr")).toThrow("Unsupported language.");
    await expect(writes.updatePreferredLanguage(actor.id, requireLanguage("es"))).resolves.toMatchObject({
      id: actor.id, preferredLanguage: "es",
    });
    expect(repository.editableById).toHaveBeenCalledExactlyOnceWith(actor.id);
    expect(save).toHaveBeenCalledOnce();
    expect(sign).not.toHaveBeenCalled();
  });
});
