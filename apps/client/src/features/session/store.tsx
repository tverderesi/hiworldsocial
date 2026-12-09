import { createContext, type PropsWithChildren } from "react";
import { useSession } from "./hooks/use-session";

export const AuthContext = createContext<ReturnType<typeof useSession>>({
  authLoading: true,
  user: null,
  login: () => undefined,
  logout: () => undefined,
});

export function AuthProvider({ children }: PropsWithChildren) {
  const state = useSession();
  return <AuthContext.Provider value={state}>{children}</AuthContext.Provider>;
}
