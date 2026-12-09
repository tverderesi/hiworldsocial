import { z } from "zod";

export const publicProfile = z.object({
  id: z.string().min(1),
  username: z.string(),
  profilePicture: z.string(),
  createdAt: z.string(),
});

export type ProfileReference = { kind: "id"; value: string } | { kind: "username"; value: string };

export function selectProfile(ownerId?: string | null, username?: string): ProfileReference | null {
  if (ownerId) return { kind: "id", value: ownerId };
  if (username) return { kind: "username", value: username };
  return null;
}
