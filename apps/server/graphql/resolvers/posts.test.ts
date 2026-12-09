import { GraphQLError } from "graphql";
import { Types } from "mongoose";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const countDocumentsMock = vi.fn();
const findOneMock = vi.fn();
const findPostsMock = vi.fn();
const saveMock = vi.fn();
const checkAuthMock = vi.fn();
const findByIdMock = vi.fn();
const deleteOneMock = vi.fn();
const ALICE_ID = "507f1f77bcf86cd799439011";
const OTHER_ID = "507f1f77bcf86cd799439022";

vi.mock("../../models/Post", () => {
  function PostMock(data: Record<string, unknown>) {
    return {
      ...data,
      save: saveMock,
    };
  }

  return {
    default: Object.assign(PostMock, {
      countDocuments: countDocumentsMock,
      findOne: findOneMock,
      find: findPostsMock,
      findById: findByIdMock,
    }),
  };
});

vi.mock("../../utils/checkAuth", () => ({
  default: checkAuthMock,
}));

function getSingleResult(response: any) {
  expect(response.body.kind).toBe("single");
  return response.body.singleResult;
}

describe("post resolvers", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    findByIdMock.mockReset();
    vi.spyOn(Date, "now").mockReturnValue(
      new Date("2026-04-23T12:00:00.000Z").getTime()
    );
    process.env.SECRET_KEY = "test-secret";
    process.env.POST_RATE_LIMIT_MAX_POSTS = "2";
    process.env.POST_RATE_LIMIT_WINDOW_SECONDS = "60";
    checkAuthMock.mockReturnValue({
      id: ALICE_ID,
      username: "alice",
      profilePicture: "ade",
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("creates a post when the user is under the rate limit", async () => {
    countDocumentsMock.mockResolvedValue(1);
    saveMock.mockResolvedValue({
      id: "post-1",
      body: "hello world",
      username: "alice",
    });

    const { createApolloServer } = await import("../../server");
    const server = createApolloServer();

    const response = await server.executeOperation({
      query: `
        mutation CreatePost($body: String!) {
          createPost(body: $body) {
            id
            body
            username
          }
        }
      `,
      variables: {
        body: "hello world",
      },
    });

    await server.stop();
    const result = getSingleResult(response);

    expect(result.errors).toBeUndefined();
    expect(result.data?.createPost).toEqual({
      id: "post-1",
      body: "hello world",
      username: "alice",
    });
    expect(countDocumentsMock).toHaveBeenCalledWith({
      user: "507f1f77bcf86cd799439011",
      createdAt: { $gte: "2026-04-23T11:59:00.000Z" },
    });
    expect(findOneMock).not.toHaveBeenCalled();
  });

  it("rejects post creation when the rate limit is exceeded", async () => {
    countDocumentsMock.mockResolvedValue(2);
    findOneMock.mockReturnValue({
      sort: vi.fn().mockReturnValue({
        select: vi
          .fn()
          .mockResolvedValue({ createdAt: "2026-04-23T11:59:30.000Z" }),
      }),
    });

    const { createApolloServer } = await import("../../server");
    const server = createApolloServer();

    const response = await server.executeOperation({
      query: `
        mutation CreatePost($body: String!) {
          createPost(body: $body) {
            id
          }
        }
      `,
      variables: {
        body: "blocked",
      },
    });

    await server.stop();
    const result = getSingleResult(response);

    expect(result.data).toBeNull();
    expect(result.errors).toHaveLength(1);
    expect((result.errors?.[0] as GraphQLError).message).toBe(
      "Rate limit exceeded. You can create up to 2 posts every 60 seconds. Try again in 30 seconds."
    );
    expect((result.errors?.[0] as GraphQLError).extensions).toMatchObject({
      code: "TOO_MANY_REQUESTS",
      errors: {
        rateLimit:
          "Rate limit exceeded. You can create up to 2 posts every 60 seconds. Try again in 30 seconds.",
      },
      retryAfterSeconds: 30,
    });
    expect(saveMock).not.toHaveBeenCalled();
  });

  it("reads newest-first without authentication and keeps the missing-detail error", async () => {
    const sort = vi.fn().mockResolvedValue([{ id: "new" }, { id: "old" }]);
    findPostsMock.mockReturnValue({ sort });
    findByIdMock.mockResolvedValue(null);
    const { createApolloServer } = await import("../../server");
    const server = createApolloServer();
    const listed = getSingleResult(await server.executeOperation({ query: "{ getPosts { id } }" }));
    const missing = getSingleResult(await server.executeOperation({
      query: '{ getPost(postId: "missing") { id } }',
    }));
    await server.stop();
    expect(listed.errors).toBeUndefined();
    expect(listed.data?.getPosts).toEqual([{ id: "new" }, { id: "old" }]);
    expect(sort).toHaveBeenCalledWith({ createdAt: -1 });
    expect(checkAuthMock).not.toHaveBeenCalled();
    expect(missing.data?.getPost).toBeNull();
    expect(missing.errors?.[0]).toMatchObject({
      message: "Post not found.", extensions: { code: "INTERNAL_SERVER_ERROR" },
    });
  });

  it("toggles the signed-in username through GraphQL and keeps the existing missing-post error", async () => {
    const post = { id: "post-1", likes: [{ username: "neighbor" }], save: saveMock };
    findByIdMock.mockResolvedValueOnce(post).mockResolvedValueOnce(post).mockResolvedValueOnce(null);
    const { createApolloServer } = await import("../../server");
    const server = createApolloServer();
    const operation = { query: 'mutation { likePost(postId: "post-1") { likes { username } likeCount } }' };
    const added = getSingleResult(await server.executeOperation(operation));
    const removed = getSingleResult(await server.executeOperation(operation));
    const missing = getSingleResult(await server.executeOperation(operation));
    await server.stop();
    expect(added.data?.likePost).toEqual({ likes: [{ username: "neighbor" }, { username: "alice" }], likeCount: 2 });
    expect(removed.data?.likePost).toEqual({ likes: [{ username: "neighbor" }], likeCount: 1 });
    expect(missing.errors?.[0]).toMatchObject({
      message: "Post doesn't exist.", extensions: { code: "BAD_USER_INPUT" },
    });
    expect(saveMock).toHaveBeenCalledTimes(2);
  });

  it("returns stable owner IDs for posts and comments without attributing legacy comments", async () => {
    findByIdMock.mockResolvedValue({
      user: new Types.ObjectId(ALICE_ID),
      comments: [
        { id: "current", user: new Types.ObjectId(OTHER_ID) },
        { id: "legacy", username: "alice" },
      ],
    });
    const { createApolloServer } = await import("../../server");
    const server = createApolloServer();
    const response = await server.executeOperation({
      query: '{ getPost(postId: "post-1") { ownerId comments { id ownerId } } }',
    });
    await server.stop();
    const result = getSingleResult(response);
    expect(result.errors).toBeUndefined();
    expect(result.data?.getPost).toEqual({
      ownerId: ALICE_ID,
      comments: [
        { id: "current", ownerId: OTHER_ID },
        { id: "legacy", ownerId: null },
      ],
    });
  });

  it.each([
    { username: "alice-old", ownerId: ALICE_ID, canDelete: true },
    { username: "alice", ownerId: OTHER_ID, canDelete: false },
    { username: "alice", ownerId: null, canDelete: false },
  ])("checks post ownership by ID ($ownerId)", async ({ username, ownerId, canDelete }) => {
    findByIdMock.mockResolvedValue({
      username,
      user: ownerId ? new Types.ObjectId(ownerId) : null,
      deleteOne: deleteOneMock,
    });
    const { createApolloServer } = await import("../../server");
    const server = createApolloServer();
    const response = await server.executeOperation({
      query: 'mutation { deletePost(postId: "post-1") }',
    });
    await server.stop();
    const result = getSingleResult(response);
    expect(deleteOneMock).toHaveBeenCalledTimes(canDelete ? 1 : 0);
    if (canDelete) {
      expect(result.errors).toBeUndefined();
    } else {
      expect(result.errors?.[0].extensions.code).toBe("FORBIDDEN");
    }
  });

  it("records the signed-in account ID on a new comment", async () => {
    const post = { comments: [], save: saveMock };
    findByIdMock.mockResolvedValue(post);
    const { createApolloServer } = await import("../../server");
    const server = createApolloServer();
    const response = await server.executeOperation({
      query: 'mutation { createComment(postId: "post-1", body: "Hi") { comments { body ownerId } } }',
    });
    await server.stop();
    const result = getSingleResult(response);

    expect(result.errors).toBeUndefined();
    expect(result.data?.createComment.comments).toEqual([{ body: "Hi", ownerId: ALICE_ID }]);
    expect(post.comments).toMatchObject([{ user: new Types.ObjectId(ALICE_ID) }]);
    expect(saveMock).toHaveBeenCalledOnce();
  });

  it.each([
    { username: "alice-old", ownerId: ALICE_ID, canDelete: true },
    { username: "alice", ownerId: OTHER_ID, canDelete: false },
    { username: "alice", ownerId: null, canDelete: false },
  ])("checks comment ownership by ID ($ownerId)", async ({ username, ownerId, canDelete }) => {
    const post = {
      comments: [{ id: "comment-1", username, user: ownerId ? new Types.ObjectId(ownerId) : null }],
      save: saveMock,
    };
    findByIdMock.mockResolvedValue(post);
    const { createApolloServer } = await import("../../server");
    const server = createApolloServer();
    const response = await server.executeOperation({
      query: 'mutation { deleteComment(postId: "post-1", commentId: "comment-1") { comments { id } } }',
    });
    await server.stop();
    const result = getSingleResult(response);
    expect(saveMock).toHaveBeenCalledTimes(canDelete ? 1 : 0);
    expect(post.comments).toHaveLength(canDelete ? 0 : 1);
    if (canDelete) {
      expect(result.errors).toBeUndefined();
    } else {
      expect(result.errors?.[0].extensions.code).toBe("FORBIDDEN");
    }
  });
});
