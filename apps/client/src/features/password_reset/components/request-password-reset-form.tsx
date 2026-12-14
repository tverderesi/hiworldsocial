import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Button, Form } from "../../../components/ui/controls";
import { Message } from "../../../components/ui/semantic-layout";
import { usePasswordResetRequest } from "../store";

export function RequestPasswordResetForm() {
  const { t } = useTranslation();
  const { email, setEmail, state, submit } = usePasswordResetRequest();
  const { feedback } = state;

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
        {t("forgotPassword.title")}
      </h1>
      <p style={{ maxWidth: 480, textAlign: "center", marginBottom: "1.5em" }}>
        {t("forgotPassword.description")}
      </p>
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
          label={t("common.email")}
          placeholder={t("common.email")}
          name="email"
          value={email}
          onChange={(event) => setEmail(event.currentTarget.value)}
          error={feedback?.kind === "failed" && feedback.errors.email !== undefined}
        />
        <Button type="submit" primary>
          {t("actions.sendResetLink")}
        </Button>
      </Form>
      {feedback?.kind === "confirmed" && (
        <Message positive style={{ marginTop: "1.5em", maxWidth: 480 }}>
          <Message.Header>{t("forgotPassword.checkEmail")}</Message.Header>
          <p>{feedback.message}</p>
        </Message>
      )}
      {feedback?.kind === "failed" && (
        <div className="ui error message" role="alert" style={{ marginTop: "1.5em" }}>
          <ul className="list">
            {Object.keys(feedback.errors).length === 0 && (
              <li>{t("forgotPassword.requestFailed")}</li>
            )}
            {Object.entries(feedback.errors).map(([field, message]) => (
              <li key={field}>{message}</li>
            ))}
          </ul>
        </div>
      )}
      <p style={{ marginTop: "1.5em" }}>
        <Link to="/login">{t("actions.backToLogin")}</Link>
      </p>
    </div>
  );
}
