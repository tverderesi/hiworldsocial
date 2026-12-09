import { z } from "zod";
import type { SupportedLanguage } from "../../../i18n";

const user = z.object({
  id: z.string().min(1),
  username: z.string(),
  email: z.string(),
  createdAt: z.string(),
  profilePicture: z.string(),
  preferredLanguage: z.string().nullish(),
  token: z.string().nullish(),
});

export const sessionResponse = z.object({ me: user.nullable() });
export type SessionUser = z.infer<typeof user>;
export type AuthUser = Omit<SessionUser, "preferredLanguage"> & {
  preferredLanguage?: SupportedLanguage | null;
};
