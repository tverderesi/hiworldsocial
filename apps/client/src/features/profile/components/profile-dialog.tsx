import { useContext } from "react";
import { Dialog, DialogBackdrop, DialogClose, DialogContent, DialogTitle } from "@ui-sdk/react/dialog";
import { useTranslation } from "react-i18next";
import moment from "moment";
import { ProfileProvider, useProfile } from "../store";
import { AuthContext } from "../../../context/auth";
import { getPictureURL } from "../../../util/profilePictureDictionary";
import { Button, ButtonIcon, buttonClass } from "../../../components/ui/controls";
import { Card, Image, Loader } from "../../../components/ui/semantic-layout";

type ProfileDialogProps = {
  username?: string;
  ownerId?: string | null;
  setProfileState: (open: boolean) => void;
  closeOnEdit?: boolean;
};

export function ProfileDialog({ ownerId, username, ...props }: ProfileDialogProps) {
  return (
    <ProfileProvider ownerId={ownerId} username={username}>
      <ProfileContent username={username} {...props} />
    </ProfileProvider>
  );
}

function ProfileContent({ username, setProfileState, closeOnEdit = true }: Omit<ProfileDialogProps, "ownerId">) {
  const { i18n, t } = useTranslation();
  const { user } = useContext(AuthContext);
  const { loading, error, profile } = useProfile();
  return (
    <Dialog open onOpenChange={setProfileState}>
      <DialogBackdrop className="hiworld-profile-backdrop" />
      <DialogContent className="hiworld-profile-dialog">
        <Card centered raised>
          <DialogClose aria-label={t("actions.close")} className={buttonClass({ circular: true, color: "red", size: "mini", icon: "close", className: "hiworld-profile-close" })}>
            <ButtonIcon name="close" />
          </DialogClose>
          {profile && <Image src={getPictureURL(profile.profilePicture)} centered />}
          <Card.Content>
            <DialogTitle render={<div />} className="header">{profile?.username ?? username ?? t("profile.title")}</DialogTitle>
            {loading && <Loader />}
            {error && <p role="alert">{i18n.resolvedLanguage === "es" ? t("errors.profileLoad") : t("common.error", { message: error.message })}</p>}
            {!loading && !error && !profile && <p>{t("profile.notFound")}</p>}
            {profile && <Card.Meta><span className="date">
              {t("profile.joined", { time: moment(profile.createdAt).fromNow() })}
            </span></Card.Meta>}
          </Card.Content>
          {profile && user?.id === profile.id && (
            <Card.Content extra>
              <Button to="/profile/editprofile" primary onClick={closeOnEdit ? () => setProfileState(false) : undefined}>
                {t("actions.editProfile")}
              </Button>
            </Card.Content>
          )}
        </Card>
      </DialogContent>
    </Dialog>
  );
}
