import moment from "moment";
import { useTranslation } from "react-i18next";
import { DeleteButton } from "./delete-button";
import NewComment from "./new-comment";
import { getPictureURL } from "../../../util/profilePictureDictionary";
import type { DetailPost } from "../entities/read";
import type { AuthUser } from "../../../context/auth";

export default function Comments({ comments, commentCount, id, user }: { comments: DetailPost["comments"]; commentCount: number; id: string; user: AuthUser | null }) {
  const { t } = useTranslation();
  return (
    <div className="ui comments">
      <h3 className="ui dividing header">
        {t("comments.count", { count: commentCount })}
      </h3>

      {comments.map((comment) => (
        <div className="comment" key={comment.id}>
          <div style={{ position: "absolute", right: "0" }}>
            <DeleteButton
              user={user}
              ownerId={comment.ownerId}
              postId={id}
              commentId={comment.id}
              basic
            />
          </div>

          <span className="avatar"><img alt="" src={getPictureURL(comment.profilePicture)} /></span>
          <div className="content">
            <span className="author">{comment.username}</span>
            <div className="metadata">
              <div>{moment(comment.createdAt).fromNow()}</div>
            </div>
            <div className="text">{comment.body}</div>
          </div>
        </div>
      ))}

      <NewComment />
    </div>
  );
}
