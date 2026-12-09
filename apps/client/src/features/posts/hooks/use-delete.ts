import { useApolloClient } from "@apollo/client/react";
import { deleteComment } from "../delete-comment-service";
import { deletePost } from "../delete-post-service";
import { useSubmit } from "./use-submit";

export function useDelete(postId: string, commentId?: string, onDeleted?: () => void) {
  const client = useApolloClient();
  const { loading, error, run } = useSubmit();
  return {
    loading, error,
    remove: () => run(async () => {
      if (commentId) await deleteComment(client, postId, commentId);
      else await deletePost(client, postId);
      onDeleted?.();
    }),
  };
}
