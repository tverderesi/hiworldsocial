import { Fragment } from "react";
import { useTranslation } from "react-i18next";
import { PostProfileLink } from "../components/PostProfileLink";

export function LikeLine({ post: { id, likes }, user }: {
  post: { id: string; likes: Array<{ id: string; username: string }> };
  user: { username: string } | null;
}) {
  const { t } = useTranslation();
  if (!likes?.length) return <p>{t("likes.nobody")}</p>;
  if (likes.length === 1) {
    const [{ username }] = likes;
    return username === user?.username ? <p>{t("likes.youLiked")}</p> : (
      <p>
        <PostProfileLink postId={id} username={username}>{username}</PostProfileLink>
        {" "}{t("likes.likedThisSingular")}
      </p>
    );
  }

  const shown = likes.slice(0, 3).reverse();
  const remaining = likes.length - shown.length;
  return (
    <p>
      {shown.map((like, index) => (
        <Fragment key={like.id}>
          {index > 0 && (index === shown.length - 1 && remaining === 0
            ? ` ${t("likes.and")} `
            : ", ")}
          <strong>
            <PostProfileLink postId={id} username={like.username}>
              {like.username === user?.username ? t("likes.you") : like.username}
            </PostProfileLink>
          </strong>
        </Fragment>
      ))}
      {remaining > 0 && ` ${t("likes.and")} ${t("likes.others", { count: remaining })}`}
      {" "}{t("likes.likedThisPlural")}
    </p>
  );
}
