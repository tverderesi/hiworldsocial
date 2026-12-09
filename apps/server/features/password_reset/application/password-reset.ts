import {
  ACCOUNT_MAX_REQUESTS, ACCOUNT_WINDOW_MS, COMPLETION_MESSAGE, IP_MAX_REQUESTS,
  IP_WINDOW_MS, PasswordResetInputFailure, REQUEST_MESSAGE, TOKEN_TTL_MS, type ResetState,
} from "../domain/reset";

interface PendingReset {
  state: ResetState;
  language?: string | null;
  save(state: ResetState): Promise<void>;
}

interface ResetTarget {
  expiresAt?: string | null;
  replacePassword(passwordHash: string): Promise<void>;
}

export interface PasswordResetPorts {
  pendingByEmail(email: string): Promise<PendingReset | null>;
  targetByHash(hash: string): Promise<ResetTarget | null>;
  generateToken(): string;
  hashToken(token: string): string;
  hashPassword(password: string): Promise<string>;
  applyIpLimit(key: string, windowMs: number, maxRequests: number): boolean;
  sendMail(email: string, token: string, language?: string | null): Promise<void>;
  reportMailFailure(): void;
  emailIsValid(email: string): boolean;
  passwordIssues(password: string): { valid: boolean; errors: Record<string, string> };
  now(): number;
}

function acknowledged() {
  return { success: true, message: REQUEST_MESSAGE };
}

export function makePasswordReset(io: PasswordResetPorts) {
  return {
    async request(email: string, address: string) {
      const normalizedEmail = email.trim().toLowerCase();
      const valid = io.emailIsValid(normalizedEmail);
      if (!io.applyIpLimit(`password-reset-ip:${address}`, IP_WINDOW_MS, IP_MAX_REQUESTS) || !valid) {
        return acknowledged();
      }
      const account = await io.pendingByEmail(normalizedEmail);
      if (!account) return acknowledged();
      const previous = account.state;
      const requestedAt = previous.requestedAt ? new Date(previous.requestedAt).getTime() : 0;
      const withinWindow = requestedAt > 0 && io.now() - requestedAt < ACCOUNT_WINDOW_MS;
      const count = withinWindow ? previous.requestCount : 0;
      if (count >= ACCOUNT_MAX_REQUESTS) return acknowledged();

      const token = io.generateToken();
      const tokenHash = io.hashToken(token);
      await account.save({
        tokenHash,
        expiresAt: new Date(io.now() + TOKEN_TTL_MS).toISOString(),
        requestedAt: new Date(io.now()).toISOString(),
        requestCount: count + 1,
      });

      try {
        await io.sendMail(normalizedEmail, token, account.language);
      } catch {
        await account.save(previous);
        io.reportMailFailure();
      }
      return acknowledged();
    },

    async complete(token: string, password: string, confirmation: string) {
      if (password !== confirmation) {
        throw new PasswordResetInputFailure("Passwords do not match.", { confirmPassword: "Passwords must match!" });
      }
      const { valid, errors } = io.passwordIssues(password);
      if (!valid) throw new PasswordResetInputFailure("Errors", errors);
      const target = await io.targetByHash(io.hashToken(token));
      if (!target?.expiresAt || new Date(target.expiresAt).getTime() < io.now()) {
        const message = "Reset link is invalid or expired.";
        throw new PasswordResetInputFailure(message, { token: message });
      }
      await target.replacePassword(await io.hashPassword(password));
      return { success: true, message: COMPLETION_MESSAGE };
    },
  };
}
