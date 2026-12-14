import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Button, Form } from "../../../components/ui/controls";
import { Message } from "../../../components/ui/semantic-layout";
import { usePasswordResetCompletion } from "../completion-store";

export function CompletePasswordResetForm() {
  const { t } = useTranslation();
  const { password, setPassword, confirmPassword, setConfirmPassword, state, submit } = usePasswordResetCompletion();
  const { feedback } = state;
  const errors = feedback?.kind === "failed" ? feedback.errors : {};

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        flexDirection: "column",
      }}
    >
      <h1
        className="page-title"
        style={{ marginBottom: "1em", marginTop: "1em" }}
      >
        {t("resetPassword.title")}
      </h1>
      <Form
        onSubmit={(event) => {
          event.preventDefault();
          void submit();
        }}
        noValidate
        style={{ width: "50%" }}
        className={state.status === "sending" ? "loading" : ""}
        aria-busy={state.status === "sending"}
      >
        <Form.Input
          type="password"
          label={t("profileForm.newPassword")}
          placeholder={t("profileForm.newPassword")}
          name="password"
          value={password}
          onChange={(event) => setPassword(event.currentTarget.value)}
          error={errors.password !== undefined}
        />
        <Form.Input
          type="password"
          label={t("register.confirmPassword")}
          placeholder={t("register.confirmPassword")}
          name="confirmPassword"
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.currentTarget.value)}
          error={errors.confirmPassword !== undefined}
        />
        <Button type="submit" primary>
          {t("actions.resetPassword")}
        </Button>
      </Form>
      {feedback?.kind === "confirmed" && (
        <Message positive style={{ marginTop: "1.5em", maxWidth: 480 }}>
          <Message.Header>{t("resetPassword.passwordUpdated")}</Message.Header>
          <p>{feedback.message}</p>
          <p>
            <Link to="/login">{t("actions.goToLogin")}</Link>
          </p>
        </Message>
      )}
      {(feedback?.kind === "failed" || feedback?.kind === "missingToken") && (
        <div className="ui error message" role="alert" style={{ marginTop: "1.5em" }}>
          <ul className="list">
            {feedback.kind === "missingToken" && <li>{t("resetPassword.invalidToken")}</li>}
            {feedback.kind === "failed" && Object.keys(errors).length === 0 && (
              <li>{t("resetPassword.resetFailed")}</li>
            )}
            {Object.entries(errors).map(([field, message]) => (
              <li key={field}>{message}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
