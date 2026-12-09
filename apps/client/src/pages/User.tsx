import { useContext } from "react";
import { useQuery } from "@apollo/client/react";
import { Dialog, DialogBackdrop, DialogClose, DialogContent, DialogTitle } from "@ui-sdk/react/dialog";
import { useTranslation } from "react-i18next";
import moment from "moment";
import { GET_USER_BY_ID_QUERY, GET_USER_QUERY } from "../util/GraphQL";
import { AuthContext } from "../context/auth";
import { getPictureURL } from "../util/profilePictureDictionary";
import { Button, ButtonIcon, buttonClass } from "../components/ui/controls";
import { Card, Image, Loader } from "../components/ui/layout";

type PublicProfile = {
  id: string;
  username: string;
  profilePicture: string;
  createdAt: string;
};

export default function Profile({ username, ownerId, setProfileState, closeOnEdit = true }: {
  username?: string;
  ownerId?: string | null;
  setProfileState: (open: boolean) => void;
  closeOnEdit?: boolean;
}) {
  const { i18n, t } = useTranslation();
  const { user } = useContext(AuthContext);
  const { loading, error, data } = useQuery<{
    getUser?: PublicProfile | null;
    getUserById?: PublicProfile | null;
  }>(ownerId ? GET_USER_BY_ID_QUERY : GET_USER_QUERY, {
    variables: ownerId ? { id: ownerId } : { username },
  });
  const profile = ownerId ? data?.getUserById : data?.getUser;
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
