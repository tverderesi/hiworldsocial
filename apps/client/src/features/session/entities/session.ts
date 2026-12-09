import { z } from "zod";
import type { SupportedLanguage } from "../../../i18n";

export const sessionUser = z.object({
  id: z.string().min(1),
  username: z.string(),
  email: z.string(),
  createdAt: z.string(),
  profilePicture: z.string(),
  preferredLanguage: z.string().nullish(),
  token: z.string().nullish(),
});

export const sessionResponse = z.object({ me: sessionUser.nullable() });
export type SessionUser = z.infer<typeof sessionUser>;
export type AuthUser = Omit<SessionUser, "preferredLanguage"> & {
  preferredLanguage?: SupportedLanguage | null;
};
