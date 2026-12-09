import { useContext } from "react";
import { useApolloClient, useMutation } from "@apollo/client/react";
import { Link, NavLink } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Button as SdkButton } from "@ui-sdk/react/button";
import { AuthContext } from "../context/auth";
import { LOGOUT_USER, ME_QUERY, UPDATE_PREFERRED_LANGUAGE } from "../util/GraphQL";
import { getPictureURL } from "../util/profilePictureDictionary";
import { useDisplayProfile } from "../util/hooks";
import Profile from "../pages/User";
import { normalizeLanguage, setPreferredLanguage, SUPPORTED_LANGUAGES } from "../i18n";
import { LanguageSelect } from "./ui/controls";
import { Image } from "./ui/layout";

export default function MenuBar() {
  const { i18n, t } = useTranslation();
  const client = useApolloClient();
  const { user, login, logout } = useContext(AuthContext);
  const { onClick, setShowProfile, showProfile } = useDisplayProfile(false);
  const [logoutUser] = useMutation(LOGOUT_USER, {
    onCompleted: async () => {
      logout();
      await client.clearStore();
      client.writeQuery({ query: ME_QUERY, data: { me: null } });
    },
    onError: () => { logout(); },
  });
  const [updatePreferredLanguage] = useMutation<any>(UPDATE_PREFERRED_LANGUAGE, {
    onCompleted: ({ updatePreferredLanguage: userData }) => login(userData),
  });
  const languageOptions = SUPPORTED_LANGUAGES.map((value) => ({
    text: t(`languages.${value}`),
    value,
  }));

  function onLanguageChange(value: string) {
    const preferredLanguage = normalizeLanguage(value);
    if (!preferredLanguage) return;
    setPreferredLanguage(preferredLanguage);
    if (user) void updatePreferredLanguage({ variables: { preferredLanguage } });
  }

  const guestLinkStyle = { fontWeight: "bold" };
  const linkStyle = { ...guestLinkStyle, height: "7vh" };

  return (
    <nav className="ui massive purple stackable pointing secondary menu">
      {user && showProfile && <Profile setProfileState={setShowProfile} username={user.username} />}
      {user ? (
        <div className="item" style={{ height: "7vh" }}>
          <Link to="/" className="logo" style={{ fontWeight: "bold" }}>Hi World! 🌎</Link>
        </div>
      ) : <NavLink end to="/" className="item logo" style={linkStyle}>Hi World! 🌎</NavLink>}
      <div className={user ? "right menu" : "right menu hiworld-guest-actions"}>
        <div className="item">
          <div style={{ display: "flex", alignItems: "center", gap: ".5rem" }}>
            <span>{t("languages.label")}</span>
            <LanguageSelect label={t("languages.label")} compact onChange={onLanguageChange}
              options={languageOptions} value={normalizeLanguage(i18n.language) ?? "en"} />
          </div>
        </div>
        {user ? (
          <>
            <SdkButton className="item hiworld-profile-trigger" onClick={onClick} style={{ ...linkStyle, color: "#9627ba" }}>
              <Image src={getPictureURL(user.profilePicture)} avatar inline style={{ marginRight: ".5rem", height: "30px", width: "auto" }} />
              {user.username}
            </SdkButton>
            <Link className="item" to="/login" style={linkStyle} onClick={() => { void logoutUser(); }}>
              {t("actions.logout")}
            </Link>
          </>
        ) : (
          <>
            <NavLink to="/login" className="item" style={guestLinkStyle}>{t("actions.login")}</NavLink>
            <NavLink to="/register" className="item" style={guestLinkStyle}>{t("actions.register")}</NavLink>
          </>
        )}
      </div>
    </nav>
  );
}
