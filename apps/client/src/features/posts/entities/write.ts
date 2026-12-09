import { z } from "zod";

export const MAX_POST_BODY_LENGTH = 512;
const postId = z.object({ id: z.string().min(1) });
const like = z.object({
  id: z.string().min(1),
  createdAt: z.string(),
  profilePicture: z.string(),
  username: z.string(),
});

export const likeResult = z.object({
  likePost: postId.extend({ likes: z.array(like.nullable()), likeCount: z.number().int().nonnegative() }),
});
export const createPostResult = z.object({ createPost: postId });
export const createCommentResult = z.object({ createComment: postId });
export const deleteCommentResult = z.object({ deleteComment: postId });
export const deletePostResult = z.object({ deletePost: z.string().trim().min(1) });
