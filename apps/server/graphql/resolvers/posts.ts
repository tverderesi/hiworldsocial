import { posts } from "../../features/posts/composition";
import type { GraphQLContext } from "../../types";
import checkAuth from "../../utils/checkAuth";
import { resolvePosts } from "./posts-errors";

interface PostArgs {
  postId: string;
}

export default {
  Query: {
    getPosts() {
      return resolvePosts(posts.listPosts());
    },
    getPost(_: unknown, { postId }: PostArgs) {
      return resolvePosts(posts.findPost(postId));
    },
  },
  Mutation: {
    createPost(_: unknown, { body }: { body: string }, context: GraphQLContext) {
      return resolvePosts(posts.createPost(body, checkAuth(context)));
    },
    deletePost(_: unknown, { postId }: PostArgs, context: GraphQLContext) {
      return resolvePosts(posts.deletePost(postId, checkAuth(context)));
    },
    likePost(_: unknown, { postId }: PostArgs, context: GraphQLContext) {
      return resolvePosts(posts.toggleLike(postId, checkAuth(context)));
    },
  },
};
