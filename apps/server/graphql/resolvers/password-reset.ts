import { passwordReset } from "../../features/password_reset/composition";
import { PasswordResetInputFailure } from "../../features/password_reset/domain/reset";
import { createUserInputError } from "../../lib/graphqlErrors";
import type { GraphQLContext } from "../../types";

function getClientAddress(context: GraphQLContext): string {
  const forwardedFor = context.req?.headers?.["x-forwarded-for"];
  const candidate = Array.isArray(forwardedFor) ? forwardedFor[0] : forwardedFor;
  return candidate?.split(",")[0]?.trim() || "unknown";
}

export default {
  async requestPasswordReset(_: unknown, { email }: { email: string }, context: GraphQLContext) {
    return passwordReset.request(email, getClientAddress(context));
  },
  async resetPassword(_: unknown, { token, password, confirmPassword }: {
    token: string; password: string; confirmPassword: string;
  }) {
    try {
      return await passwordReset.complete(token, password, confirmPassword);
    } catch (error) {
      if (error instanceof PasswordResetInputFailure) {
        throw createUserInputError(error.message, { errors: error.fields });
      }
      throw error;
    }
  },
};
