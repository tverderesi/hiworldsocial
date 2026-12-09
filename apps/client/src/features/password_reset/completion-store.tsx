import { createContext, useContext, type ReactNode } from "react";
import { useCompletionForm } from "./hooks/use-password-reset-completion";

const CompletionContext = createContext<ReturnType<typeof useCompletionForm> | null>(null);

export function PasswordResetCompletionProvider({ children, token }: { children: ReactNode; token: string }) {
  const form = useCompletionForm(token);
  return <CompletionContext.Provider value={form}>{children}</CompletionContext.Provider>;
}

export function usePasswordResetCompletion() {
  const context = useContext(CompletionContext);
  if (!context) throw new Error("Missing PasswordResetCompletionProvider.");
  return context;
}
