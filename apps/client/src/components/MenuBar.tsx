import { Link, NavLink } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Button as TessellateButton } from "@tverderesi/tessellate/button";
import { getPictureURL } from "../util/profilePictureDictionary";
import { useDisplayProfile } from "../util/hooks";
import Profile from "../pages/User";
import { normalizeLanguage, SUPPORTED_LANGUAGES } from "../i18n";
import { MenuAccountProvider, useMenuSession } from "../features/session/menu-store";
import { LanguageSelect } from "./ui/controls";
import { Image } from "./ui/semantic-layout";

export default function MenuBar() {
  return <MenuAccountProvider><MenuBarContent /></MenuAccountProvider>;
}

function MenuBarContent() {
  const { i18n, t } = useTranslation();
  const { user, chooseLanguage, signOut } = useMenuSession();
  const { onClick, setShowProfile, showProfile } = useDisplayProfile(false);
  const languageOptions = SUPPORTED_LANGUAGES.map((value) => ({
    text: t(`languages.${value}`),
    value,
  }));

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
            <LanguageSelect label={t("languages.label")} compact onChange={chooseLanguage}
              options={languageOptions} value={normalizeLanguage(i18n.language) ?? "en"} />
          </div>
        </div>
        {user ? (
          <>
            <TessellateButton unstyled className="item hiworld-profile-trigger" onClick={onClick} style={{ ...linkStyle, color: "#9627ba" }}>
              <Image src={getPictureURL(user.profilePicture)} avatar inline style={{ marginRight: ".5rem", height: "30px", width: "auto" }} />
              {user.username}
            </TessellateButton>
            <Link className="item" to="/login" style={linkStyle} onClick={() => { void signOut(); }}>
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
