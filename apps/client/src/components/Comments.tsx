import moment from "moment";
import { useTranslation } from "react-i18next";
import { DeleteButton } from "../atoms/DeleteButton";
import { DELETE_COMMENT_MUTATION } from "../util/GraphQL";
import NewComment from "./NewComment";
import { getPictureURL } from "../util/profilePictureDictionary";
export default function Comments({ comments, commentCount, id, user }) {
  const { t } = useTranslation();
  return (
    <div className="ui comments">
      <h3 className="ui dividing header">
        {t("comments.count", { count: commentCount })}
      </h3>

      {comments.map((comment: any) => (
        <div className="comment" key={comment.id}>
          <div style={{ position: "absolute", right: "0" }}>
            <DeleteButton
              user={user}
              username={comment.username}
              mutation={DELETE_COMMENT_MUTATION}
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

      <NewComment id={id} />
    </div>
  );
}
