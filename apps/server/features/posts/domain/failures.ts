export type PostsFailureKind =
  | "missing-detail"
  | "missing-like-post"
  | "missing-comment-post"
  | "empty-comment"
  | "missing-comment-author"
  | "missing-comment"
  | "foreign-comment";

export class PostsFailure extends Error {
  constructor(readonly kind: PostsFailureKind, readonly detail?: string) {
    super(kind);
  }
}
