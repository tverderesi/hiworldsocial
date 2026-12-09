import { z } from "zod";
import { sessionUser } from "./session";

export const loginInput = z.object({ username: z.string(), password: z.string() });
export const registerInput = loginInput.extend({
  email: z.string(), confirmPassword: z.string(), profilePicture: z.string(),
});

export type LoginInput = z.infer<typeof loginInput>;
export type RegisterInput = z.infer<typeof registerInput>;
export const loginResponse = z.object({ login: sessionUser });
export const registerResponse = z.object({ register: sessionUser });
export const fieldErrors = z.record(z.string(), z.string());
