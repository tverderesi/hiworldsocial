import { createContext, useContext, type PropsWithChildren } from "react";
import type { LoginInput, RegisterInput } from "./entities/credentials";
import { useAccountForm } from "./hooks/use-account-form";
import { requestLogin } from "./login-service";
import { requestRegistration } from "./register-service";

const LoginContext = createContext<ReturnType<typeof useAccountForm<LoginInput>> | null>(null);
const RegistrationContext = createContext<ReturnType<typeof useAccountForm<RegisterInput>> | null>(null);

const loginInput: LoginInput = { username: "", password: "" };
const registerInput: RegisterInput = { ...loginInput, email: "", confirmPassword: "", profilePicture: "ade" };

export function LoginProvider({ children }: PropsWithChildren) {
  const state = useAccountForm(loginInput, requestLogin);
  return <LoginContext.Provider value={state}>{children}</LoginContext.Provider>;
}

export function RegistrationProvider({ children, onSuccess }: PropsWithChildren<{ onSuccess: () => void }>) {
  const state = useAccountForm(registerInput, requestRegistration, onSuccess);
  return <RegistrationContext.Provider value={state}>{children}</RegistrationContext.Provider>;
}

export function useLoginForm() {
  const state = useContext(LoginContext);
  if (!state) throw new Error("Missing LoginProvider.");
  return state;
}

export function useRegistrationForm() {
  const state = useContext(RegistrationContext);
  if (!state) throw new Error("Missing RegistrationProvider.");
  return state;
}
