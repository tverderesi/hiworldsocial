import { z } from "zod";

const messageSchema = z.string().refine((value) => value.trim().length > 0);

const confirmationSchema = z.object({
  requestPasswordReset: z.object({
    success: z.literal(true),
    message: messageSchema,
  }),
}).transform(({ requestPasswordReset }) => ({
  kind: "confirmed" as const,
  message: requestPasswordReset.message,
}));

const fieldErrorsSchema = z.object({
  email: messageSchema.optional().catch(undefined),
  general: messageSchema.optional().catch(undefined),
}).transform(({ email, general }) => ({
  ...(email === undefined ? {} : { email }),
  ...(general === undefined ? {} : { general }),
}));

type Confirmation = z.infer<typeof confirmationSchema>;
type FieldErrors = z.infer<typeof fieldErrorsSchema>;

export type Feedback = Confirmation | { kind: "failed"; errors: FieldErrors };

export function readConfirmation(data: unknown): Confirmation | null {
  const parsed = confirmationSchema.safeParse(data);
  return parsed.success ? parsed.data : null;
}

export function readFieldErrors(data: unknown): FieldErrors {
  const parsed = fieldErrorsSchema.safeParse(data);
  return parsed.success ? parsed.data : {};
}
