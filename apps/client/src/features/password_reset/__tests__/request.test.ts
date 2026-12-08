import { describe, expect, it } from "vitest";
import { readConfirmation, readFieldErrors } from "../entities/request";

describe("password reset response boundary", () => {
  it.each([
    undefined,
    { requestPasswordReset: null },
    { requestPasswordReset: { success: "true", message: "Unexpected" } },
    { requestPasswordReset: { success: true, message: 123 } },
    { requestPasswordReset: { success: true, message: " " } },
  ])("rejects missing or malformed data: %j", (data) => {
    expect(readConfirmation(data)).toBeNull();
  });

  it("passes through only supported, nonblank error strings", () => {
    expect(readFieldErrors({ email: "Invalid email", general: {}, unrelated: "Ignore" }))
      .toEqual({ email: "Invalid email" });
  });
});
