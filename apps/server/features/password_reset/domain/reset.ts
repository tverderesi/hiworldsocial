export const TOKEN_TTL_MS = 30 * 60 * 1000;
export const ACCOUNT_WINDOW_MS = 15 * 60 * 1000;
export const ACCOUNT_MAX_REQUESTS = 3;
export const IP_WINDOW_MS = 15 * 60 * 1000;
export const IP_MAX_REQUESTS = 5;

export const REQUEST_MESSAGE =
  "If an account exists for that email, a password reset link has been sent.";
export const COMPLETION_MESSAGE =
  "Your password has been reset. You can now log in with the new password.";

export class PasswordResetInputFailure extends Error {
  constructor(message: string, readonly fields: Record<string, string>) {
    super(message);
  }
}

export interface ResetState {
  tokenHash: string | null;
  expiresAt: string | null;
  requestedAt: string | null;
  requestCount: number;
}

export const clearedReset: ResetState = {
  tokenHash: null, expiresAt: null, requestedAt: null, requestCount: 0,
};
