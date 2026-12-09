import bcrypt from "bcryptjs";
import { createHash, randomBytes } from "node:crypto";
import { checkRateLimit } from "../../lib/rateLimit";
import { validateEmail, validatePassword } from "../../utils/validators";
import { makePasswordReset } from "./application/password-reset";
import { mongoPasswordReset } from "./infrastructure/mongo-password-reset";
import { sendPasswordResetEmail } from "./infrastructure/reset-mailer";

export const passwordReset = makePasswordReset({
  ...mongoPasswordReset,
  generateToken: () => randomBytes(32).toString("hex"),
  hashToken: (token) => createHash("sha256").update(token).digest("hex"),
  hashPassword: (password) => bcrypt.hash(password, 12),
  applyIpLimit: (key, windowMs, maxRequests) => checkRateLimit({ key, windowMs, maxRequests }),
  sendMail: sendPasswordResetEmail,
  reportMailFailure: () => console.error("Password reset email delivery failed"),
  emailIsValid: (email) => validateEmail(email).valid,
  passwordIssues: validatePassword,
  now: () => Date.now(),
});
