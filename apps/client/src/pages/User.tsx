import { useContext } from "react";
import { useQuery } from "@apollo/client/react";
import { Dialog, DialogBackdrop, DialogClose, DialogContent, DialogTitle } from "@ui-sdk/react/dialog";
import { useTranslation } from "react-i18next";
import moment from "moment";
import { GET_USER_QUERY } from "../util/GraphQL";
import { AuthContext } from "../context/auth";
import { getPictureURL } from "../util/profilePictureDictionary";
import { Button, ButtonIcon, buttonClass } from "../components/ui/controls";
import { Card, Image, Loader } from "../components/ui/layout";

export default function Profile({ username, setProfileState }: {
  username: string;
  setProfileState: (open: boolean) => void;
}) {
  const { t } = useTranslation();
  const { user } = useContext(AuthContext);
  const { loading, error, data } = useQuery<any>(GET_USER_QUERY, { variables: { username } });

  return (
    <Dialog open onOpenChange={setProfileState}>
      <DialogBackdrop className="hiworld-profile-backdrop" />
      <DialogContent className="hiworld-profile-dialog">
        <Card centered raised>
          <DialogClose aria-label={t("actions.close")} className={buttonClass({ circular: true, color: "red", size: "mini", icon: "close", className: "hiworld-profile-close" })}>
            <ButtonIcon name="close" />
          </DialogClose>
          {data?.getUser && <Image src={getPictureURL(data.getUser.profilePicture)} centered />}
          <Card.Content>
            <DialogTitle render={<div />} className="header">{username}</DialogTitle>
            {loading && <Loader />}
            {error && <p role="alert">{t("common.error", { message: error.message })}</p>}
            {data?.getUser && <Card.Meta><span className="date">
              {t("profile.joined", { time: moment(data.getUser.createdAt).fromNow() })}
            </span></Card.Meta>}
          </Card.Content>
          {data?.getUser && user?.username === username && (
            <Card.Content extra>
              <Button to="/profile/editprofile" primary onClick={() => setProfileState(false)}>
                {t("actions.editProfile")}
              </Button>
            </Card.Content>
          )}
        </Card>
      </DialogContent>
    </Dialog>
  );
}
