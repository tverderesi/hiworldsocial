import { Input } from "@tverderesi/tessellate/input";
import { useContext } from "react";
import { Form, Button, LanguageSelect } from "../../../components/ui/controls";
import { Container, Grid, Loader } from "../../../components/ui/semantic-layout";
import { useTranslation } from "react-i18next";
import { formatLegacyError } from "../../../locales/legacy-error-copy";
import { Navigate, useNavigate } from "react-router-dom";
import { AuthContext } from "../../../context/auth";
import { ProfilePictureSelector } from "../../../atoms/ProfilePictureSelector";
import { SUPPORTED_LANGUAGES } from "../../../i18n";

import { EditProfileProvider, useEditProfileForm } from "../edit-store";

export function EditProfilePage() {
  const { authLoading, user, login } = useContext(AuthContext);
  const { i18n } = useTranslation();
  const navigate = useNavigate();
  if (authLoading) return <Loader />;
  if (!user) return <Navigate to="/login" state={{ fromEditProfile: true }} replace />;
  return (
    <EditProfileProvider key={user.id} user={user} language={i18n.language} onUpdated={(updated) => {
      login(updated);
      navigate("/", { replace: true });
    }}>
      <EditProfileContent />
    </EditProfileProvider>
  );
}

function EditProfileContent() {
  const { i18n, t } = useTranslation();
  const { values, errors, requestFailed, loading, onChange, onLanguageChange, onSubmit } = useEditProfileForm();
  const languageOptions = SUPPORTED_LANGUAGES.map((value) => ({
    text: t(`languages.${value}`),
    value,
  }));

  return loading ? (
    <Loader />
  ) : (
    <Container>
      <h1>{t("profileForm.title")}</h1>
      {requestFailed && <p role="alert" className="ui error message">{t("errors.tryAgain")}</p>}
      {Object.keys(errors).length > 0 && (
        <div className="ui error message">
          <ul className="list">
            {Object.entries(errors).map(([field, value]) => (
              <li key={field}>{formatLegacyError(value, i18n.resolvedLanguage, t)}</li>
            ))}
          </ul>
        </div>
      )}
      <Form onSubmit={onSubmit}>
        <Form.Field>
          <label htmlFor="profile-newUsername">{t("profileForm.newUsername")}</label>
          <Input data-slot="input" id="profile-newUsername"
            name="newUsername"
            placeholder={t("common.username")}
            value={values.newUsername}
            onChange={onChange}
          />
        </Form.Field>

        <Form.Field>
          <label htmlFor="profile-email">{t("common.email")}</label>
          <Input data-slot="input" id="profile-email"
            placeholder={t("common.email")}
            name="email"
            value={values.email}
            onChange={onChange}
          />
        </Form.Field>
        <Form.Field>
          <label htmlFor="profile-oldPassword">{t("profileForm.oldPassword")}</label>
          <Input data-slot="input" id="profile-oldPassword"
            name="oldPassword"
            type="password"
            placeholder={t("common.password")}
            value={values.oldPassword}
            onChange={onChange}
          />
        </Form.Field>
        <Form.Field>
          <label htmlFor="profile-newPassword">{t("profileForm.newPassword")}</label>
          <Input data-slot="input" id="profile-newPassword"
            name="newPassword"
            type="password"
            placeholder={t("profileForm.newPassword")}
            value={values.newPassword}
            onChange={onChange}
          />
        </Form.Field>
        <Form.Field>
          <label htmlFor="profile-confirmPassword">{t("profileForm.confirmNewPassword")}</label>
          <Input data-slot="input" id="profile-confirmPassword"
            type="password"
            placeholder={t("profileForm.confirmNewPassword")}
            name="confirmPassword"
            value={values.confirmPassword}
            onChange={onChange}
          />
        </Form.Field>
        <Form.Field>
          <label>{t("languages.label")}</label>
          <LanguageSelect
            label={t("languages.label")}
            name="preferredLanguage"
            onChange={onLanguageChange}
            options={languageOptions}
            value={values.preferredLanguage}
          />
        </Form.Field>
        <ProfilePictureSelector value={values.profilePicture} onChange={(value) => onChange({ target: { name: "profilePicture", value } })} update />
        <Grid.Row
          style={{
            display: "grid",
            justifyContent: "center",
            margin: "1rem 0",
          }}
        >
          <Button type="submit" color="purple" size="big">
            {t("actions.saveChanges")}
          </Button>
        </Grid.Row>
      </Form>
    </Container>
  );
}
