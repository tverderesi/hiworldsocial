import type { AddressInfo } from "node:net";
import type { Server } from "node:http";
import jwt from "jsonwebtoken";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import User from "./models/User";
import Post from "./models/Post";
import { createApolloApp } from "./server";

describe("GraphQL HTTP transport", () => {
  let httpServer: Server;
  let baseUrl: string;

  beforeAll(async () => {
    vi.stubEnv("SECRET_KEY", "local-http-test-secret");
    vi.stubEnv("NODE_ENV", "production");
    const app = await createApolloApp();
    httpServer = app.httpServer;
    await new Promise<void>((resolve, reject) => {
      httpServer.once("error", reject);
      httpServer.listen(0, "127.0.0.1", resolve);
    });
    baseUrl = `http://127.0.0.1:${(httpServer.address() as AddressInfo).port}`;
  });

  afterAll(async () => {
    if (httpServer?.listening) {
      await new Promise<void>((resolve, reject) => {
        httpServer.close((error) => error ? reject(error) : resolve());
      });
    }
    vi.unstubAllEnvs();
  });

  it("redirects the root to GraphQL", async () => {
    const response = await fetch(baseUrl, { redirect: "manual" });
    expect(response.status).toBe(302);
    expect(response.headers.get("location")).toBe("/graphql");
    await response.text();
  });

  it("serves a JSON request and retains allowed-origin credentials", async () => {
    const origin = "http://127.0.0.1:5173";
    const response = await fetch(`${baseUrl}/graphql`, {
      method: "POST",
      headers: { "content-type": "application/json", origin },
      body: JSON.stringify({ query: "{ me { id } }" }),
    });
    expect(response.status).toBe(200);
    expect(response.headers.get("access-control-allow-origin")).toBe(origin);
    expect(response.headers.get("access-control-allow-credentials")).toBe("true");
    expect(await response.json()).toEqual({ data: { me: null } });
  });

  it("passes bearer authorization to GraphQL resolvers", async () => {
    const account = {
      id: "507f1f77bcf86cd799439011",
      email: "reader@example.test",
      username: "reader",
      profilePicture: "ade",
      createdAt: "2026-04-23T00:00:00.000Z",
    };
    const findById = vi.spyOn(User, "findById").mockResolvedValue(account);
    const token = jwt.sign({ id: account.id }, "local-http-test-secret");

    try {
      const response = await fetch(`${baseUrl}/graphql`, {
        method: "POST",
        headers: {
          authorization: `Bearer ${token}`,
          "content-type": "application/json",
        },
        body: JSON.stringify({ query: "{ me { id email } }" }),
      });
      expect(response.status).toBe(200);
      expect(await response.json()).toEqual({
        data: { me: { id: account.id, email: account.email } },
      });
      expect(findById).toHaveBeenCalledWith(account.id);
    } finally {
      findById.mockRestore();
    }
  });

  it("preserves post and comment ownership at the real HTTP boundary", async () => {
    const ownerId = "507f1f77bcf86cd799439011";
    const foreignId = "507f1f77bcf86cd799439022";
    const postId = "507f1f77bcf86cd799439033";
    const ownCommentId = "507f1f77bcf86cd799439044";
    const legacyCommentId = "507f1f77bcf86cd799439055";
    let available = true;
    const save = vi.fn().mockResolvedValue(undefined);
    const remove = vi.fn(async () => { available = false; });
    const post = {
      id: postId,
      user: ownerId,
      body: "Synthetic public post",
      comments: [
        { id: ownCommentId, user: ownerId, username: "fixture" },
        { id: legacyCommentId, username: "fixture" },
      ],
      save,
      deleteOne: remove,
    };
    const find = vi.spyOn(Post, "findById").mockImplementation(
      () => Promise.resolve(available ? post : null) as unknown as ReturnType<typeof Post.findById>,
    );
    const tokenFor = (id: string, exp: number) =>
      jwt.sign({ id, username: "fixture", profilePicture: "ade", exp }, "local-http-test-secret");
    const future = Math.floor(Date.now() / 1000) + 3600;
    const owner = tokenFor(ownerId, future);
    const foreign = tokenFor(foreignId, future);
    const expired = tokenFor(ownerId, 1);

    async function request(query: string, variables: Record<string, string>, token?: string) {
      const response = await fetch(`${baseUrl}/graphql`, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          ...(token ? { authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ query, variables }),
      });
      return { status: response.status, body: await response.json() };
    }
    const detail = "query Detail($postId: ID!) { getPost(postId: $postId) { id ownerId comments { id ownerId } } }";
    const deletePost = "mutation Remove($postId: ID!) { deletePost(postId: $postId) }";
    const deleteComment = "mutation Remove($postId: String!, $commentId: String!) { deleteComment(postId: $postId, commentId: $commentId) { comments { id ownerId } } }";
    const originalComments = [
      { id: ownCommentId, ownerId },
      { id: legacyCommentId, ownerId: null },
    ];
    try {
      expect(await request(detail, { postId })).toEqual({
        status: 200,
        body: { data: { getPost: { id: postId, ownerId, comments: originalComments } } },
      });
      find.mockClear();
      for (const token of [undefined, expired, "invalid.fixture.token"]) {
        expect(await request(deletePost, { postId }, token)).toMatchObject({
          status: 401, body: { data: null, errors: [{ extensions: { code: "UNAUTHENTICATED" } }] },
        });
      }
      expect(find).not.toHaveBeenCalled();
      // The foreign actor deliberately shares the display username, but not the stable ID.
      expect(await request(deletePost, { postId }, foreign)).toMatchObject({
        status: 403, body: { errors: [{ extensions: { code: "FORBIDDEN" } }] },
      });
      expect(await request(deleteComment, { postId, commentId: ownCommentId }, foreign)).toMatchObject({
        status: 403, body: { errors: [{ extensions: { code: "FORBIDDEN" } }] },
      });
      expect(await request(deleteComment, { postId, commentId: legacyCommentId }, owner)).toMatchObject({
        status: 403, body: { errors: [{ extensions: { code: "FORBIDDEN" } }] },
      });
      expect(save).not.toHaveBeenCalled();
      expect(remove).not.toHaveBeenCalled();
      expect((await request(detail, { postId })).body.data.getPost.comments).toEqual(originalComments);

      expect(await request(deleteComment, { postId, commentId: ownCommentId }, owner)).toEqual({
        status: 200,
        body: { data: { deleteComment: { comments: [originalComments[1]] } } },
      });
      expect(save).toHaveBeenCalledTimes(1);
      expect((await request(detail, { postId })).body.data.getPost.comments).toEqual([originalComments[1]]);
      expect(await request(deletePost, { postId }, owner)).toEqual({
        status: 200, body: { data: { deletePost: "Post deleted successfully." } },
      });
      expect(remove).toHaveBeenCalledTimes(1);
      expect(await request(detail, { postId })).toMatchObject({
        status: 200, body: { data: { getPost: null }, errors: [{ message: "Post not found." }] },
      });
      expect(await request(deletePost, { postId }, owner)).toMatchObject({
        status: 200, body: { data: null, errors: [{ extensions: { code: "BAD_USER_INPUT" } }] },
      });
      expect(remove).toHaveBeenCalledTimes(1);
    } finally {
      find.mockRestore();
    }
  });

  it("returns HTTP 400 when a GraphQL variable is missing", async () => {
    const response = await fetch(`${baseUrl}/graphql`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        query: "query Lookup($id: ID!) { getUserById(id: $id) { id } }",
      }),
    });
    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({ errors: [expect.objectContaining({
      message: expect.stringContaining('Variable "$id"'),
    })] });
  });
});
