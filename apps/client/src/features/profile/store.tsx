import { createContext, useContext, type PropsWithChildren } from "react";
import { usePublicProfile } from "./hooks/use-public-profile";

const ProfileContext = createContext<ReturnType<typeof usePublicProfile> | null>(null);

export function ProfileProvider({ ownerId, username, children }: PropsWithChildren<{
  ownerId?: string | null;
  username?: string;
}>) {
  const state = usePublicProfile(ownerId, username);
  return <ProfileContext.Provider value={state}>{children}</ProfileContext.Provider>;
}

export function useProfile() {
  const state = useContext(ProfileContext);
  if (!state) throw new Error("Missing ProfileProvider.");
  return state;
}
