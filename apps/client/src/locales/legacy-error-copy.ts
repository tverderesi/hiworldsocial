import type { TFunction } from "i18next";

// The legacy API has field names and English detail strings, rather than stable
// per-field error identifiers. Translate only the intentionally exposed cases.
const keysByMessage = new Map<string, string>([
  ["Authentication required.", "errors.authenticationRequired"],
  ["E-mail must not be empty!", "errors.emailRequired"],
  ["Email must be a valid email address.", "errors.emailInvalid"],
  ["Invalid/Expired token", "errors.authenticationRequired"],
  ["Password must contain at least one uppercase case, one lowercase letter, one number and one symbol.", "errors.passwordComplexity"],
  ["Password must not be empty!", "errors.passwordRequired"],
  ["Password must not be empty or contain spaces!", "errors.passwordRequiredNoSpaces"],
  ["Passwords do not match.", "errors.passwordMismatch"],
  ["Passwords must match!", "errors.passwordMismatch"],
  ["Post body must not be empty", "errors.postEmpty"],
  ["Post body must not be longer than 512 characters", "errors.postTooLong"],
  ["This email is already registered.", "errors.emailTaken"],
  ["This email is already registered to another account.", "errors.emailTaken"],
  ["This username is taken!", "errors.usernameTaken"],
  ["Unsupported language.", "errors.languageUnsupported"],
  ["User not found!", "errors.userNotFound"],
  ["User not found.", "errors.userNotFound"],
  ["Username is taken.", "errors.usernameTaken"],
  ["Username must not be empty!", "errors.usernameRequired"],
  ["Wrong credentials.", "errors.wrongCredentials"],
]);

export function formatLegacyError(message: unknown, language: string | undefined, t: TFunction) {
  const text = typeof message === "string" ? message : "";
  if (language !== "es") return text;
  return t(keysByMessage.get(text) ?? "errors.tryAgain");
}
