import { Button, Form } from "../../../components/ui/controls";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

import { formatLegacyError } from "../../../locales/legacy-error-copy";

import { LoginProvider, useLoginForm } from "../credentials-store";

function LoginContent() {
  const { i18n, t } = useTranslation();
  const { values, errors, requestFailed, loading, onChange, onSubmit } = useLoginForm();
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
        style={{ marginBottom: "2em", marginTop: "1em" }}
      >
        {t("actions.login")}
      </h1>
      <Form
        onSubmit={onSubmit}
        noValidate
        style={{ width: "50%" }}
        className={loading ? "loading" : ""}
      >
        <Form.Input
          label={t("common.username")}
          placeholder={t("common.username")}
          name="username"
          value={values.username}
          onChange={onChange}
          error={errors?.username ? true : false}
        />

        <Form.Input
          type="password"
          label={t("common.password")}
          placeholder={t("common.password")}
          name="password"
          value={values.password}
          onChange={onChange}
          error={errors?.password ? true : false}
        />

        <Button type="submit" primary>
          {t("actions.login")}
        </Button>
      </Form>
      <p style={{ marginTop: "1em" }}>
        <Link to="/forgot-password">{t("forgotPassword.title")}</Link>
      </p>
      {requestFailed && <p role="alert" className="ui error message">{t("errors.tryAgain")}</p>}
      {errors && Object.keys(errors).length > 0 && (
        <div className="ui error message">
          <ul className="list">
            {Object.entries(errors).map(([field, value]) => (
              <li key={field}>{formatLegacyError(value, i18n.resolvedLanguage, t)}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export function LoginPage() {
  return <LoginProvider><LoginContent /></LoginProvider>;
}
