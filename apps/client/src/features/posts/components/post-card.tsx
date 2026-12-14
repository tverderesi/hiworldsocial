import { Card } from "../../../components/ui/semantic-layout";
import { Button as TessellateButton } from "@tverderesi/tessellate/button";
import moment from "moment";
import { Link } from "react-router-dom";
import { useContext } from "react";
import { AuthContext } from "../../../context/auth";
import { LikeButton } from "./like-button";
import { DeleteButton } from "./delete-button";
import { CommentButton } from "./comment-button";
import { getPictureURL } from "../../../util/profilePictureDictionary";
import Profile from "../../../pages/User";
import { useDisplayProfile } from "../../../util/hooks";

import type { FeedPost } from "../entities/read";

export default function PostCard({
  post: {
    body,
    createdAt,
    username,
    likeCount,
    commentCount,
    id,
    ownerId,
    likes,
    profilePicture,
  },
}: {
  post: FeedPost;
}) {
  const { user } = useContext(AuthContext);
  const { showProfile, setShowProfile } = useDisplayProfile(false);

  return (
    <>
      <Card style={{ height: "100%" }} fluid key={username + createdAt}>
        {showProfile && ownerId && (
          <Profile
            username={username}
            ownerId={ownerId}
            key={ownerId}
            setProfileState={setShowProfile}
          />
        )}
        <Card.Content>
          {ownerId ? (
            <TessellateButton unstyled className="hiworld-post-avatar" aria-label={username} onClick={() => setShowProfile(true)}>
              <img src={getPictureURL(profilePicture)} alt="" />
            </TessellateButton>
          ) : (
            <span className="hiworld-post-avatar" style={{ cursor: "default" }}>
              <img src={getPictureURL(profilePicture)} alt="" />
            </span>
          )}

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
            ownerId={ownerId}
            postId={id}
          />
        </Card.Content>
      </Card>
    </>
  );
}
