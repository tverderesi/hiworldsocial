import { createContext, useContext, type ReactNode } from "react";
import { useRequestForm } from "./hooks/use-password-reset-request";

const PasswordResetRequestContext = createContext<ReturnType<typeof useRequestForm> | null>(null);

export function PasswordResetRequestProvider({ children }: { children: ReactNode }) {
  const form = useRequestForm();
  return <PasswordResetRequestContext.Provider value={form}>{children}</PasswordResetRequestContext.Provider>;
}

export function usePasswordResetRequest() {
  const context = useContext(PasswordResetRequestContext);
  if (!context) throw new Error("Missing PasswordResetRequestProvider.");
  return context;
}
