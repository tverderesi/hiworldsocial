import type { AddressInfo } from "node:net";
import type { Server } from "node:http";
import jwt from "jsonwebtoken";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import User from "./models/User";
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
