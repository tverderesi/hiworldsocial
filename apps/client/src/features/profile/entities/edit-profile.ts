import { z } from "zod";
import { sessionUser } from "../../../entities/authenticated-account";

export const editProfile = z.object({
  oldUsername: z.string(), newUsername: z.string(), email: z.string(),
  oldPassword: z.string(), newPassword: z.string(), confirmPassword: z.string(),
  profilePicture: z.string(), preferredLanguage: z.string(),
});

export type EditProfileInput = z.infer<typeof editProfile>;
export const editProfileResponse = z.object({ updateUser: sessionUser });
export const fieldErrors = z.record(z.string(), z.string());
