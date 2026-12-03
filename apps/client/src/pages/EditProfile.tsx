import { Input as SdkInput } from "@ui-sdk/react/input";
import { useState, useContext } from "react";
import { Form, Button, LanguageSelect } from "../components/ui/controls";
import { Container, Grid, Loader } from "../components/ui/layout";
import { useTranslation } from "react-i18next";
import { useForm } from "../util/hooks";
import { useMutation } from "@apollo/client/react";
import { UPDATE_USER_MUTATION } from "../util/GraphQL";
import { getGraphQLErrors } from "../util/errors";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/auth";
import { ProfilePictureSelector } from "../atoms/ProfilePictureSelector";
import { setPreferredLanguage } from "../i18n";

export function EditProfile() {
  const { i18n, t } = useTranslation();
  const navigate = useNavigate();
  const context = useContext(AuthContext) as any;
  const user = context.user;

  const initialState: any = {
    oldUsername: user.username,
    newUsername: "",
    email: user.email,
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
    profilePicture: user.profilePicture,
    preferredLanguage: user.preferredLanguage ?? i18n.language,
  };

  const { onChange, onSubmit, values } = useForm(updateUser, initialState);

  const [errors, setErrors] = useState({}) as any;

  const [changeUser, { loading }] = useMutation<any>(UPDATE_USER_MUTATION, {
    update(_, { data: { updateUser: userData } }) {
      context.login(userData);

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

  const languageOptions = [
    { key: "en", text: t("languages.en"), value: "en" },
    { key: "pt", text: t("languages.pt"), value: "pt" },
  ];

  function onLanguageChange(preferredLanguage: string) {
    if (preferredLanguage !== "en" && preferredLanguage !== "pt") return;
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
            {Object.values(errors).map((value: any) => (
              <li key={value}>{value}</li>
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
