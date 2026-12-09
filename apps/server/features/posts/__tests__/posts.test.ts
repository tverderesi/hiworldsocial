import { describe, expect, it, vi } from "vitest";
import { createPostsUseCases, type PostsPorts } from "../application/posts";

const now = "2026-04-23T12:00:00.000Z";
const alice = { id: "account-alice", username: "alice", profilePicture: "ade" };
const post = { id: "post-1" };

function fixture() {
  const save = vi.fn().mockResolvedValue(post);
  const add = vi.fn().mockResolvedValue(post);
  const remove = vi.fn().mockResolvedValue(post);
  const hasLike = vi.fn().mockReturnValue(false);
  const findComment = vi.fn().mockReturnValue({ index: 1, ownerId: alice.id });
  const deleted = vi.fn().mockResolvedValue(undefined);
  const rate = vi.fn().mockResolvedValue(undefined);
  const repository = {
    createPost: vi.fn().mockResolvedValue(post),
    postForDeletion: vi.fn().mockResolvedValue({ ownerId: alice.id, remove: deleted }),
    listNewest: vi.fn().mockResolvedValue([post]),
    find: vi.fn().mockResolvedValue(post),
    editLikes: vi.fn().mockResolvedValue({ hasLike, save }),
    editComments: vi.fn().mockResolvedValue({ findComment, add, remove }),
  } satisfies PostsPorts<typeof post>;

  return { repository, save, add, remove, hasLike, findComment, deleted, rate, posts: createPostsUseCases(repository, () => now, rate) };
}

describe("post feature use cases", () => {
  it("validates before quota lookup and keeps the untrimmed body when writing", async () => {
    const { posts, repository, rate } = fixture();
    await expect(posts.createPost("   ", alice)).rejects.toThrow("invalid-post-body");
    expect(rate).not.toHaveBeenCalled();
    expect(repository.createPost).not.toHaveBeenCalled();
    await posts.createPost("  Hello, World!  ", alice);
    expect(rate).toHaveBeenCalledExactlyOnceWith(alice.id);
    expect(repository.createPost).toHaveBeenCalledExactlyOnceWith({
      body: "  Hello, World!  ", authorId: alice.id, username: alice.username,
      profilePicture: alice.profilePicture, createdAt: now,
    });
  });

  it("does not delete another account's post or an unowned post", async () => {
    const { posts, repository, deleted } = fixture();
    repository.postForDeletion.mockResolvedValueOnce({ ownerId: null, remove: deleted })
      .mockResolvedValueOnce({ ownerId: "different", remove: deleted });
    await expect(posts.deletePost(post.id, alice)).rejects.toMatchObject({ kind: "foreign-post" });
    await expect(posts.deletePost(post.id, alice)).rejects.toMatchObject({ kind: "foreign-post" });
    expect(deleted).not.toHaveBeenCalled();
    await expect(posts.deletePost(post.id, alice)).resolves.toBe("Post deleted successfully.");
    expect(deleted).toHaveBeenCalledOnce();
  });

  it("returns the list in repository order and distinguishes missing detail", async () => {
    const { posts, repository } = fixture();
    expect(await posts.listPosts()).toEqual([post]);
    expect(await posts.findPost(post.id)).toEqual(post);
    repository.find.mockResolvedValueOnce(null);
    await expect(posts.findPost("missing")).rejects.toMatchObject({ kind: "missing-detail" });
  });

  it("toggles the current username and never saves a missing post", async () => {
    const { posts, repository, save, hasLike } = fixture();
    await posts.toggleLike(post.id, alice);
    expect(hasLike).toHaveBeenCalledWith(alice.username);
    expect(save).toHaveBeenLastCalledWith({
      kind: "add", like: { username: alice.username, profilePicture: alice.profilePicture, createdAt: now },
    });
    hasLike.mockReturnValueOnce(true);
    await posts.toggleLike(post.id, alice);
    expect(save).toHaveBeenLastCalledWith({ kind: "remove", username: alice.username });
    repository.editLikes.mockResolvedValueOnce(null);
    await expect(posts.toggleLike("missing", alice)).rejects.toMatchObject({ kind: "missing-like-post" });
    expect(save).toHaveBeenCalledTimes(2);
  });

  it("uses signed-in identity and preserves the original non-blank comment body", async () => {
    const { posts, add } = fixture();
    await posts.createComment(post.id, "  Example  ", alice);
    expect(add).toHaveBeenCalledWith({
      authorId: alice.id, username: alice.username, profilePicture: alice.profilePicture,
      body: "  Example  ", createdAt: now,
    });
    await expect(posts.createComment(post.id, " \t", alice)).rejects.toMatchObject({ kind: "empty-comment" });
    expect(add).toHaveBeenCalledOnce();
  });

  it("denies legacy or different owner IDs and persists a matching owner's removal", async () => {
    const { posts, remove, findComment } = fixture();
    findComment.mockReturnValueOnce({ index: 1, ownerId: null }).mockReturnValueOnce({ index: 1, ownerId: "other" });
    await expect(posts.deleteComment(post.id, "comment-1", alice)).rejects.toMatchObject({ kind: "foreign-comment" });
    await expect(posts.deleteComment(post.id, "comment-1", alice)).rejects.toMatchObject({ kind: "foreign-comment" });
    expect(remove).not.toHaveBeenCalled();
    await posts.deleteComment(post.id, "comment-1", alice);
    expect(remove).toHaveBeenCalledOnce();
    expect(remove).toHaveBeenCalledWith({ index: 1, ownerId: alice.id });
  });
});
