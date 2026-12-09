import { PostsFailure } from "../domain/failures";

type Actor = Readonly<{ id: string; username: string; profilePicture: string }>;
type NewLike = Readonly<{ username: string; profilePicture: string; createdAt: string }>;
type NewComment = NewLike & Readonly<{ authorId: string; body: string }>;

export type LikeEdit = { kind: "remove"; username: string } | { kind: "add"; like: NewLike };
export type CommentRemoval = { index: number; ownerId: string | null };

export interface LikesEditor<TPost> {
  hasLike(username: string): boolean;
  save(edit: LikeEdit): Promise<TPost>;
}

export interface CommentsEditor<TPost> {
  findComment(id: string): CommentRemoval | null;
  add(comment: NewComment): Promise<TPost>;
  remove(comment: CommentRemoval): Promise<TPost>;
}

export interface PostsPorts<TPost> {
  listNewest(): Promise<TPost[]>;
  find(id: string): Promise<TPost | null>;
  editLikes(id: string): Promise<LikesEditor<TPost> | null>;
  editComments(id: string): Promise<CommentsEditor<TPost> | null>;
}

export function createPostsUseCases<TPost>(
  repository: PostsPorts<TPost>,
  now: () => string,
) {
  return {
    listPosts: () => repository.listNewest(),
    async findPost(id: string) {
      const post = await repository.find(id);
      if (!post) throw new PostsFailure("missing-detail");
      return post;
    },
    async toggleLike(id: string, actor: Pick<Actor, "username" | "profilePicture">) {
      const editor = await repository.editLikes(id);
      if (!editor) throw new PostsFailure("missing-like-post");
      const { username, profilePicture } = actor;
      return editor.save(editor.hasLike(username)
        ? { kind: "remove", username }
        : { kind: "add", like: { username, profilePicture, createdAt: now() } });
    },
    async createComment(id: string, body: string, actor: Actor) {
      // Keep lookup and failure precedence compatible with the GraphQL API.
      const editor = await repository.editComments(id);
      if (!body.trim()) throw new PostsFailure("empty-comment");
      if (!actor.username) throw new PostsFailure("missing-comment-author", String(actor.username));
      if (!editor) throw new PostsFailure("missing-comment-post");
      return editor.add({
        body, authorId: actor.id, username: actor.username,
        profilePicture: actor.profilePicture, createdAt: now(),
      });
    },
    async deleteComment(id: string, commentId: string, actor: Pick<Actor, "id">) {
      const editor = await repository.editComments(id);
      if (!editor) throw new PostsFailure("missing-comment-post");
      const comment = editor.findComment(commentId);
      if (!comment) throw new PostsFailure("missing-comment");
      if (comment.ownerId !== actor.id) throw new PostsFailure("foreign-comment");
      return editor.remove(comment);
    },
  };
}
