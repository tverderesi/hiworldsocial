import { Card } from "./ui/layout";
import { Button as SdkButton } from "@ui-sdk/react/button";
import moment from "moment";
import { Link } from "react-router-dom";
import { useContext } from "react";
import { AuthContext } from "../context/auth";
import { LikeButton } from "../atoms/LikeButton";
import { DeleteButton } from "../atoms/DeleteButton";
import { CommentButton } from "../atoms/CommentButton";
import { DELETE_POST } from "../util/GraphQL";
import { getPictureURL } from "../util/profilePictureDictionary";
import Profile from "../pages/User";
import { useDisplayProfile } from "../util/hooks";

export default function Post({
  post: {
    body,
    createdAt,
    username,
    likeCount,
    commentCount,
    id,
    likes,
    profilePicture,
  },
}: {
  post: any;
}) {
  const { user } = useContext(AuthContext) as any;
  const { showProfile, setShowProfile } = useDisplayProfile(false);

  return (
    <>
      <Card style={{ height: "100%" }} fluid key={username + createdAt}>
        {showProfile && (
          <Profile
            username={username}
            key={username}
            setProfileState={setShowProfile}
          />
        )}
        <Card.Content>
          <SdkButton className="hiworld-post-avatar" aria-label={username} onClick={() => setShowProfile(true)}>
            <img src={getPictureURL(profilePicture)} alt="" />
          </SdkButton>

          <Card.Header>{username}</Card.Header>
          <Link className="meta" to={`/posts/${id}`}>
            {moment(createdAt).fromNow()}
          </Link>
          <Card.Description>{body}</Card.Description>
        </Card.Content>
        <Card.Content
          extra
          style={{
            display: "flex",
            justifyContent: "space-between",
            width: "100%",
          }}
        >
          <div
            style={{
              width: "calc(100% - 40px)",
              gap: "0.5rem",
              display: "flex",
            }}
          >
            <CommentButton id={id} commentCount={commentCount} />

            <LikeButton
              post={{ id, likeCount, likes }}
              user={user}
              showLabel={true}
            />
          </div>

          <DeleteButton
            user={user}
            username={username}
            mutation={DELETE_POST}
            postId={id}
          />
        </Card.Content>
      </Card>
    </>
  );
}
