import {
  createForbiddenError,
  createUserInputError,
} from "../../lib/graphqlErrors";
import Post from "../../models/Post";
import { posts } from "../../features/posts/composition";
import type { GraphQLContext } from "../../types";
import { resolvePosts } from "./posts-errors";
import checkAuth from "../../utils/checkAuth";
import { enforcePostRateLimit } from "../../utils/postRateLimit";
import { validatePostBody } from "../../utils/validators";

interface PostArgs {
  postId: string;
}

interface CreatePostArgs {
  body: string;
}

function toError(error: unknown): Error {
  return error instanceof Error ? error : new Error(String(error));
}

const postsResolvers = {
  Query: {
    getPosts() {
      return resolvePosts(posts.listPosts());
    },

    getPost(_: unknown, { postId }: PostArgs) {
      return resolvePosts(posts.findPost(postId));
    },
  },

  Mutation: {
    async createPost(
      _: unknown,
      { body }: CreatePostArgs,
      context: GraphQLContext
    ) {
      const user = checkAuth(context);
      const { valid, errors } = validatePostBody(body);

      if (!valid) {
        throw createUserInputError("Invalid post body.", { errors });
      }

      await enforcePostRateLimit(user.id);

      const newPost = new Post({
        body,
        user: user.id,
        username: user.username,
        profilePicture: user.profilePicture,
        createdAt: new Date().toISOString(),
      });

      return await newPost.save();
    },

    async deletePost(_: unknown, { postId }: PostArgs, context: GraphQLContext) {
      const user = checkAuth(context);

      try {
        const post = await Post.findById(postId);

        if (!post) {
          throw createUserInputError("Post not found.");
        }

        if (post.user?.toString() !== user.id) {
          throw createForbiddenError(
            "You can't delete posts from another user!"
          );
        }

        await post.deleteOne();
        return "Post deleted successfully.";
      } catch (error) {
        throw toError(error);
      }
    },

    likePost(_: unknown, { postId }: PostArgs, context: GraphQLContext) {
      const actor = checkAuth(context);
      return resolvePosts(posts.toggleLike(postId, actor));
    },
  },
};

export default postsResolvers;
