type FieldErrors = Readonly<Partial<Record<"email" | "general", string>>>;

export type Feedback =
  | { kind: "confirmed"; message: string }
  | { kind: "failed"; errors: FieldErrors };

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

export function readConfirmation(data: unknown): Extract<Feedback, { kind: "confirmed" }> | null {
  if (!isRecord(data) || !isRecord(data.requestPasswordReset)) return null;
  const { success, message } = data.requestPasswordReset;
  return success === true && typeof message === "string" && message.trim()
    ? { kind: "confirmed", message }
    : null;
}

export function readFieldErrors(data: unknown): FieldErrors {
  const errors: Partial<Record<"email" | "general", string>> = {};
  if (!isRecord(data)) return errors;
  for (const field of ["email", "general"] as const) {
    const value = data[field];
    if (typeof value === "string" && value.trim()) errors[field] = value;
  }
  return errors;
}
