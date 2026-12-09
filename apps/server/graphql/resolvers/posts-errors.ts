import { PostsFailure } from "../../features/posts/domain/failures";
import { createForbiddenError, createUserInputError } from "../../lib/graphqlErrors";

export async function resolvePosts<T>(operation: Promise<T>): Promise<T> {
  try {
    return await operation;
  } catch (error: unknown) {
    if (!(error instanceof PostsFailure)) {
      throw error instanceof Error ? error : new Error(String(error));
    }
    switch (error.kind) {
      case "missing-detail":
        throw new Error("Post not found.");
      case "missing-like-post":
        throw createUserInputError("Post doesn't exist.");
      case "missing-comment-post":
        throw createUserInputError("Post not found!");
      case "empty-comment":
        throw createUserInputError("Empty comment.", {
          errors: { body: "Comment body must not be empty." },
        });
      case "missing-comment-author":
        throw new Error(`user not found. ${error.detail}`);
      case "missing-comment":
        throw createUserInputError("Comment not found!");
      case "foreign-comment":
        throw createForbiddenError(
          "Action not allowed. Comment wasn't made by the authenticated user.",
        );
    }
  }
}
