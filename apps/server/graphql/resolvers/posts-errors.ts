import { InvalidPostBody, PostRateLimitFailure, PostsFailure } from "../../features/posts/domain/failures";
import { createForbiddenError, createGraphQLError, createUserInputError } from "../../lib/graphqlErrors";

export async function resolvePosts<T>(operation: Promise<T>): Promise<T> {
  try {
    return await operation;
  } catch (error: unknown) {
    if (error instanceof InvalidPostBody) {
      throw createUserInputError("Invalid post body.", { errors: error.errors });
    }
    if (error instanceof PostRateLimitFailure) {
      const { maxPosts, windowSeconds, retryAfterSeconds } = error;
      const message = `Rate limit exceeded. You can create up to ${maxPosts} posts every ${windowSeconds} seconds. Try again in ${retryAfterSeconds} seconds.`;
      throw createGraphQLError(message, "TOO_MANY_REQUESTS", {
        errors: { rateLimit: message },
        retryAfterSeconds,
      });
    }
    if (!(error instanceof PostsFailure)) {
      throw error instanceof Error ? error : new Error(String(error));
    }
    switch (error.kind) {
      case "missing-detail":
        throw new Error("Post not found.");
      case "missing-delete-post":
        throw createUserInputError("Post not found.");
      case "foreign-post":
        throw createForbiddenError("You can't delete posts from another user!");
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
