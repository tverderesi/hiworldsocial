import { z } from "zod";

const message = z.string().refine((value) => value.trim().length > 0);

const confirmationSchema = z.object({
  resetPassword: z.object({ success: z.literal(true), message }),
}).transform(({ resetPassword }) => ({
  kind: "confirmed" as const,
  message: resetPassword.message,
}));

const completionErrorsSchema = z.object({
  confirmPassword: message.optional().catch(undefined),
  general: message.optional().catch(undefined),
  password: message.optional().catch(undefined),
  token: message.optional().catch(undefined),
});

type Confirmation = z.infer<typeof confirmationSchema>;
type CompletionErrors = z.infer<typeof completionErrorsSchema>;

export type CompletionFeedback =
  | Confirmation
  | { kind: "failed"; errors: CompletionErrors }
  | { kind: "missingToken" };

export function readCompletion(data: unknown): Confirmation | null {
  const parsed = confirmationSchema.safeParse(data);
  return parsed.success ? parsed.data : null;
}

export function readCompletionErrors(data: unknown): CompletionErrors {
  const parsed = completionErrorsSchema.safeParse(data);
  return parsed.success ? parsed.data : {};
}
