import { useApolloClient } from "@apollo/client/react";
import type { FeedPost } from "../entities/read";
import { toggleLike } from "../like-service";
import { useSubmit } from "./use-submit";

export type LikeInput = Pick<FeedPost, "id" | "likeCount" | "likes">;

export function useLike(post: LikeInput, username?: string) {
  const client = useApolloClient();
  const { run } = useSubmit();
  const liked = Boolean(username && post.likes.some((like) => like.username === username));
  return {
    liked,
    likeCount: post.likeCount,
    toggle: () => username ? run(() => toggleLike(client, post.id)) : Promise.resolve(),
  };
}
