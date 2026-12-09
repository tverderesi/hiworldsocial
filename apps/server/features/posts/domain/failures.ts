export type PostsFailureKind =
  | "missing-detail"
  | "missing-like-post"
  | "missing-comment-post"
  | "empty-comment"
  | "missing-comment-author"
  | "missing-comment"
  | "foreign-comment"
  | "missing-delete-post"
  | "foreign-post";

export class PostsFailure extends Error {
  constructor(readonly kind: PostsFailureKind, readonly detail?: string) {
    super(kind);
  }
}

export class InvalidPostBody extends Error {
  constructor(readonly errors: Record<string, string>) {
    super("invalid-post-body");
  }
}

export class PostRateLimitFailure extends Error {
  constructor(
    readonly maxPosts: number,
    readonly windowSeconds: number,
    readonly retryAfterSeconds: number,
  ) {
    super("post-rate-limit");
  }
}
