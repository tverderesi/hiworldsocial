import { useMutation } from "@apollo/client/react";
import { useTranslation } from "react-i18next";
import { Button } from "../components/ui/controls";
import { LIKE_POST } from "../util/GraphQL";

export function LikeButton({
  post: { id, likeCount, likes },
  user,
  showLabel = true,
}) {
  const { t } = useTranslation();
  const liked = Boolean(user && likes.some((like: { username: string }) => like.username === user.username));
  const [likePost] = useMutation(LIKE_POST, { variables: { PostId: id } });
  return (
    <Button
      basic={!liked}
      color="red"
      icon="heart"
      count={showLabel ? likeCount : undefined}
      tooltip={t("actions.likePost")}
      aria-pressed={user ? liked : undefined}
      to={user ? undefined : "/login"}
      onClick={user ? () => likePost() : undefined}
    />
  );
}
