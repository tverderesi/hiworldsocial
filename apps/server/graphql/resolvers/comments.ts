import {
  createForbiddenError,
  createUserInputError,
} from "../../lib/graphqlErrors";
import { Types } from "mongoose";
import Post from "../../models/Post";
import {
  GraphQLContext,
  PostComment,
} from "../../types";
import checkAuth from "../../utils/checkAuth";

interface CreateCommentArgs {
  postId: string;
  body: string;
}

interface DeleteCommentArgs {
  postId: string;
  commentId: string;
}

const commentsResolvers = {
  Mutation: {
    async createComment(
      _: unknown,
      { postId, body }: CreateCommentArgs,
      context: GraphQLContext
    ) {
      const { id, username, profilePicture } = checkAuth(context);
      const post = await Post.findById(postId);

      switch (true) {
        case body.trim() === "":
          throw createUserInputError("Empty comment.", {
            errors: { body: "Comment body must not be empty." },
          });
        case !username:
          throw new Error(`user not found. ${username}`);
        case !post:
          throw createUserInputError("Post not found!");
        default:
          post.comments.unshift({
            body,
            profilePicture,
            username,
            user: new Types.ObjectId(id),
            createdAt: new Date().toISOString(),
          });

          await post.save();
          return post;
      }
    },

    async deleteComment(
      _: unknown,
      { postId, commentId }: DeleteCommentArgs,
      context: GraphQLContext
    ) {
      const { id } = checkAuth(context);
      const post = await Post.findById(postId);

      if (!post) {
        throw createUserInputError("Post not found!");
      }

      const commentIdx = post.comments.findIndex(
        (comment: PostComment) => comment.id === commentId
      );

      switch (true) {
        case commentIdx === -1:
          throw createUserInputError("Comment not found!");
        case post.comments[commentIdx]?.user?.toString() !== id:
          throw createForbiddenError(
            "Action not allowed. Comment wasn't made by the authenticated user."
          );
        default:
          post.comments.splice(commentIdx, 1);
          await post.save();
          return post;
      }
    },
  },
};

export default commentsResolvers;
