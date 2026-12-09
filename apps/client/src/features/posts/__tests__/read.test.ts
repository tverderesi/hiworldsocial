import { describe, expect, it } from "vitest";
import { readFeed } from "../feed-service";
import { readPost } from "../detail-service";

const like = { id: "like", username: "neighbor", createdAt: "2026-01-01", profilePicture: "chris" };
const post = {
  id: "post", ownerId: null, username: "author", createdAt: "2026-01-01",
  body: "Hello", profilePicture: "chris", commentCount: 1, likeCount: 1,
  likes: [null, like],
  comments: [null, { ...like, body: "Hi again", ownerId: null }],
};

describe("post read contracts", () => {
  it("allows nullable list entries and keeps the original post order", () => {
    expect(readFeed({ getPosts: [post, null, { ...post, id: "another" }] }).map(({ id }) => id))
      .toEqual(["post", "another"]);
    expect(readFeed({ getPosts: [post] })[0].likes).toEqual([
      { id: like.id, username: like.username, createdAt: like.createdAt },
    ]);
    expect(readFeed({ getPosts: null })).toEqual([]);
  });

  it("keeps anonymous legacy ownership and skips null comments before rendering", () => {
    const detail = readPost({ getPost: post });
    expect(detail?.ownerId).toBeNull();
    expect(detail?.comments).toEqual([post.comments[1]]);
    expect(detail?.likes).toEqual([like]);
    expect(readPost({ getPost: null })).toBeNull();
  });

  it("does not pass an invalid GraphQL response to a route as a post", () => {
    expect(readFeed({ getPosts: [{ ...post, id: 42 }] })).toEqual([]);
    expect(readPost({ getPost: { ...post, comments: "not a list" } })).toBeNull();
  });
});
