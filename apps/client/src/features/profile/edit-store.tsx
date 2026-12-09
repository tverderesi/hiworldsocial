import { createContext, useContext, type PropsWithChildren } from "react";
import type { AuthUser } from "../../entities/authenticated-account";
import { useEditProfile } from "./hooks/use-edit-profile";

const EditProfileContext = createContext<ReturnType<typeof useEditProfile> | null>(null);

export function EditProfileProvider({ children, user, language, onUpdated }: PropsWithChildren<{
  user: AuthUser;
  language: string;
  onUpdated: (user: AuthUser) => void;
}>) {
  const state = useEditProfile(user, language, onUpdated);
  return <EditProfileContext.Provider value={state}>{children}</EditProfileContext.Provider>;
}

export function useEditProfileForm() {
  const state = useContext(EditProfileContext);
  if (!state) throw new Error("Missing EditProfileProvider.");
  return state;
}
