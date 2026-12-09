import { posts } from "../../features/posts/composition";
import type { GraphQLContext } from "../../types";
import checkAuth from "../../utils/checkAuth";
import { resolvePosts } from "./posts-errors";

const commentsResolvers = {
  Mutation: {
    createComment(
      _: unknown,
      { postId, body }: { postId: string; body: string },
      context: GraphQLContext,
    ) {
      const actor = checkAuth(context);
      return resolvePosts(posts.createComment(postId, body, actor));
    },

    deleteComment(
      _: unknown,
      { postId, commentId }: { postId: string; commentId: string },
      context: GraphQLContext,
    ) {
      const actor = checkAuth(context);
      return resolvePosts(posts.deleteComment(postId, commentId, actor));
    },
  },
};

export default commentsResolvers;
