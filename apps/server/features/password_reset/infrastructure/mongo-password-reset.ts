import User from "../../../models/User";
import type { UserDocument } from "../../../types";
import { clearedReset, type ResetState } from "../domain/reset";
import type { PasswordResetPorts } from "../application/password-reset";

function writeReset(user: UserDocument, state: ResetState) {
  user.passwordResetTokenHash = state.tokenHash;
  user.passwordResetExpiresAt = state.expiresAt;
  user.passwordResetRequestedAt = state.requestedAt;
  user.passwordResetRequestCount = state.requestCount;
}

export const mongoPasswordReset: Pick<PasswordResetPorts, "pendingByEmail" | "targetByHash"> = {
  async pendingByEmail(email) {
    const user = await User.findOne({ email });
    if (!user) return null;
    return {
      state: {
        tokenHash: user.passwordResetTokenHash ?? null,
        expiresAt: user.passwordResetExpiresAt ?? null,
        requestedAt: user.passwordResetRequestedAt ?? null,
        requestCount: user.passwordResetRequestCount ?? 0,
      },
      language: user.preferredLanguage,
      async save(state) {
        writeReset(user, state);
        await user.save();
      },
    };
  },
  async targetByHash(passwordResetTokenHash) {
    const user = await User.findOne({ passwordResetTokenHash });
    if (!user) return null;
    return {
      expiresAt: user.passwordResetExpiresAt,
      async replacePassword(passwordHash) {
        user.password = passwordHash;
        writeReset(user, clearedReset);
        await user.save();
      },
    };
  },
};
