import { useTranslation } from "react-i18next";
import { Button } from "../../../components/ui/controls";
import type { FeedPost } from "../entities/read";
import { LikeProvider, usePostLike } from "../like-store";

export function LikeButton({ post, user, showLabel = true }: {
  post: Pick<FeedPost, "id" | "likeCount" | "likes">;
  user: { username: string } | null;
  showLabel?: boolean;
}) {
  return (
    <LikeProvider post={post} username={user?.username}>
      <LikeControl signedIn={Boolean(user)} showLabel={showLabel} />
    </LikeProvider>
  );
}

function LikeControl({ signedIn, showLabel }: { signedIn: boolean; showLabel: boolean }) {
  const { t } = useTranslation();
  const { likeCount, liked, toggle } = usePostLike();
  return (
    <Button
      basic={!liked}
      color="red"
      icon="heart"
      count={showLabel ? likeCount : undefined}
      tooltip={t("actions.likePost")}
      aria-pressed={signedIn ? liked : undefined}
      to={signedIn ? undefined : "/login"}
      onClick={signedIn ? () => { void toggle(); } : undefined}
    />
  );
}
