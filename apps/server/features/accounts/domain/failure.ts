export class AccountInputFailure extends Error {
  constructor(message: string, readonly fields: Record<string, string>) {
    super(message);
  }
}

export function badAccountInput(message: string, details: { errors: Record<string, string> }) {
  return new AccountInputFailure(message, details.errors);
}

const supportedLanguages = ["en", "pt", "es"] as const;
export type SupportedLanguage = (typeof supportedLanguages)[number];

export function requireLanguage(language: string): SupportedLanguage {
  const supported = supportedLanguages.find((candidate) => candidate === language);
  if (!supported) {
    throw badAccountInput("Unsupported language.", {
      errors: { preferredLanguage: "Unsupported language." },
    });
  }
  return supported;
}
