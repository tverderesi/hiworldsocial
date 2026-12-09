import { useSearchParams } from "react-router-dom";
import { CompletePasswordResetForm } from "../components/complete-password-reset-form";
import { PasswordResetCompletionProvider } from "../completion-store";

export function CompletePasswordResetPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") ?? "";

  return (
    <PasswordResetCompletionProvider key={token} token={token}>
      <CompletePasswordResetForm />
    </PasswordResetCompletionProvider>
  );
}
