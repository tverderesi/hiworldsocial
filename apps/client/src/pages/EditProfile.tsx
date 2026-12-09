import { Input as SdkInput } from "@ui-sdk/react/input";
import { useState, useContext } from "react";
import { Form, Button, LanguageSelect } from "../components/ui/controls";
import { Container, Grid, Loader } from "../components/ui/layout";
import { useTranslation } from "react-i18next";
import { useForm } from "../util/hooks";
import { useMutation } from "@apollo/client/react";
import { UPDATE_USER_MUTATION } from "../util/GraphQL";
import { formatLegacyError } from "../locales/legacy-error-copy";
import { getGraphQLErrors } from "../util/errors";
import { Navigate, useNavigate } from "react-router-dom";
import { AuthContext, type AuthUser } from "../context/auth";
import { ProfilePictureSelector } from "../atoms/ProfilePictureSelector";
import { normalizeLanguage, setPreferredLanguage, SUPPORTED_LANGUAGES } from "../i18n";

export function EditProfile() {
  const { authLoading, user, login } = useContext(AuthContext);
  if (authLoading) return <Loader />;
  if (!user) return <Navigate to="/login" state={{ fromEditProfile: true }} replace />;
  return <EditProfileForm key={user.id} user={user} login={login} />;
}

function EditProfileForm({ user, login }: { user: AuthUser; login: (user: AuthUser) => void }) {
  const { i18n, t } = useTranslation();
  const navigate = useNavigate();

  const initialState: any = {
    oldUsername: user.username,
    newUsername: "",
    email: user.email,
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
    profilePicture: user.profilePicture,
    preferredLanguage: normalizeLanguage(user.preferredLanguage) ?? normalizeLanguage(i18n.language) ?? "en",
  };

  const { onChange, onSubmit, values } = useForm(updateUser, initialState);

  const [errors, setErrors] = useState<Record<string, string>>({});

  const [changeUser, { loading }] = useMutation<any>(UPDATE_USER_MUTATION, {
    update(_, { data: { updateUser: userData } }) {
      login(userData);

      navigate("/", { replace: true });
    },
    onError(err) {
      setErrors(getGraphQLErrors(err));
    },
    variables: { updateProfileInput: values },
  });

  function updateUser() {
    changeUser();
  }

  const languageOptions = SUPPORTED_LANGUAGES.map((value) => ({
    text: t(`languages.${value}`),
    value,
  }));

  function onLanguageChange(value: string) {
    const preferredLanguage = normalizeLanguage(value);
    if (!preferredLanguage) return;
    onChange({
      target: {
        name: "preferredLanguage",
        value: preferredLanguage,
      },
    });
    setPreferredLanguage(preferredLanguage);
  }

  return loading ? (
    <Loader />
  ) : (
    <Container>
      <h1>{t("profileForm.title")}</h1>
      {Object.keys(errors)?.length > 0 && (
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
          <SdkInput id="profile-newUsername"
            name="newUsername"
            placeholder={t("common.username")}
            value={values.newUsername}
            onChange={onChange}
          />
        </Form.Field>

        <Form.Field>
          <label htmlFor="profile-email">{t("common.email")}</label>
          <SdkInput id="profile-email"
            placeholder={t("common.email")}
            name="email"
            value={values.email}
            onChange={onChange}
          />
        </Form.Field>
        <Form.Field>
          <label htmlFor="profile-oldPassword">{t("profileForm.oldPassword")}</label>
          <SdkInput id="profile-oldPassword"
            name="oldPassword"
            type="password"
            placeholder={t("common.password")}
            value={values.oldPassword}
            onChange={onChange}
          />
        </Form.Field>
        <Form.Field>
          <label htmlFor="profile-newPassword">{t("profileForm.newPassword")}</label>
          <SdkInput id="profile-newPassword"
            name="newPassword"
            type="password"
            placeholder={t("profileForm.newPassword")}
            value={values.newPassword}
            onChange={onChange}
          />
        </Form.Field>
        <Form.Field>
          <label htmlFor="profile-confirmPassword">{t("profileForm.confirmNewPassword")}</label>
          <SdkInput id="profile-confirmPassword"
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
