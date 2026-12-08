import { RequestPasswordResetForm } from "../components/request-password-reset-form";
import { PasswordResetRequestProvider } from "../store";

export function RequestPasswordResetPage() {
  return (
    <PasswordResetRequestProvider>
      <RequestPasswordResetForm />
    </PasswordResetRequestProvider>
  );
}
