import { z } from "zod";

export const MAX_POST_BODY_LENGTH = 512;
const postBody = z.string().trim()
  .min(1, "Post body must not be empty")
  .max(MAX_POST_BODY_LENGTH, `Post body must not be longer than ${MAX_POST_BODY_LENGTH} characters`);

export function validatePostBody(body: string) {
  const result = postBody.safeParse(body);
  return result.success
    ? { valid: true as const, errors: {} }
    : { valid: false as const, errors: { body: result.error.issues[0].message } };
}
