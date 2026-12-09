import type { Request } from "express";
import { GraphQLError } from "graphql";
import { beforeEach, describe, expect, it, vi } from "vitest";

const findOneMock = vi.fn();
const findByIdMock = vi.fn();
const findMock = vi.fn();
const saveMock = vi.fn();
const hashMock = vi.fn();
const compareMock = vi.fn();
const signMock = vi.fn();
const verifyMock = vi.fn();
const sendEmailMock = vi.fn();

vi.mock("../../models/User", () => {
  function UserMock(data: Record<string, unknown>) {
    return {
      ...data,
      save: saveMock,
    };
  }

  return {
    default: Object.assign(UserMock, {
      findOne: findOneMock,
      findById: findByIdMock,
      find: findMock,
    }),
  };
});

vi.mock("bcryptjs", () => ({
  default: {
    hash: hashMock,
    compare: compareMock,
  },
}));

vi.mock("jsonwebtoken", () => ({
  default: {
    sign: signMock,
    verify: verifyMock,
  },
}));

vi.mock("../../lib/email", () => ({
  sendEmail: sendEmailMock,
}));

function getSingleResult(response: any) {
  expect(response.body.kind).toBe("single");
  return response.body.singleResult;
}

describe("user resolvers", () => {
  beforeEach(() => {
    findOneMock.mockReset();
    findByIdMock.mockReset();
    findMock.mockReset();
    saveMock.mockReset();
    hashMock.mockReset();
    compareMock.mockReset();
    signMock.mockReset();
    verifyMock.mockReset();
    sendEmailMock.mockReset();
    process.env.SECRET_KEY = "test-secret";
  });

  it("registers a user through the GraphQL mutation", async () => {
    findOneMock.mockResolvedValueOnce(null).mockResolvedValueOnce(null);
    hashMock.mockResolvedValue("hashed-password");
    signMock.mockReturnValue("signed-token");

    const savedUser = {
      id: "user-1",
      email: "alice@example.com",
      username: "alice",
      password: "hashed-password",
      createdAt: "2026-04-23T00:00:00.000Z",
      profilePicture: "ade",
      toObject() {
        return {
          email: this.email,
          username: this.username,
          password: this.password,
          createdAt: this.createdAt,
          profilePicture: this.profilePicture,
        };
      },
    };

    saveMock.mockResolvedValue(savedUser);

    const { createApolloServer } = await import("../../server");
    const server = createApolloServer();

    const response = await server.executeOperation({
      query: `
        mutation Register($registerInput: RegisterInput!) {
          register(registerInput: $registerInput) {
            id
            username
            email
            profilePicture
            createdAt
            token
          }
        }
      `,
      variables: {
        registerInput: {
          username: "alice",
          email: "alice@example.com",
          password: "Password1!",
          confirmPassword: "Password1!",
          profilePicture: "ade",
        },
      },
    });

    await server.stop();
    const result = getSingleResult(response);

    expect(result.errors).toBeUndefined();
    expect(result.data?.register).toEqual({
      id: "user-1",
      username: "alice",
      email: "alice@example.com",
      profilePicture: "ade",
      createdAt: "2026-04-23T00:00:00.000Z",
      token: "signed-token",
    });
    expect(hashMock).toHaveBeenCalledWith("Password1!", 12);
    expect(findOneMock).toHaveBeenNthCalledWith(1, { username: "alice" });
    expect(findOneMock).toHaveBeenNthCalledWith(2, { email: "alice@example.com" });
  });

  it("rejects duplicate usernames during registration", async () => {
    findOneMock.mockResolvedValueOnce({ username: "alice" });

    const { createApolloServer } = await import("../../server");
    const server = createApolloServer();

    const response = await server.executeOperation({
      query: `
        mutation Register($registerInput: RegisterInput!) {
          register(registerInput: $registerInput) {
            id
          }
        }
      `,
      variables: {
        registerInput: {
          username: "alice",
          email: "alice@example.com",
          password: "Password1!",
          confirmPassword: "Password1!",
          profilePicture: "ade",
        },
      },
    });

    await server.stop();
    const result = getSingleResult(response);

    expect(result.data).toBeNull();
    expect(result.errors).toHaveLength(1);
    expect((result.errors?.[0] as GraphQLError).extensions?.errors).toMatchObject({
      username: "This username is taken!",
    });
  });

  it("logs a user in with valid credentials", async () => {
    compareMock.mockResolvedValue(true);
    signMock.mockReturnValue("signed-token");
    findOneMock.mockResolvedValue({
      id: "user-1",
      email: "alice@example.com",
      username: "alice",
      password: "hashed-password",
      createdAt: "2026-04-23T00:00:00.000Z",
      profilePicture: "ade",
      toObject() {
        return {
          email: this.email,
          username: this.username,
          password: this.password,
          createdAt: this.createdAt,
          profilePicture: this.profilePicture,
        };
      },
    });

    const { createApolloServer } = await import("../../server");
    const server = createApolloServer();

    const response = await server.executeOperation({
      query: `
        mutation Login($username: String!, $password: String!) {
          login(username: $username, password: $password) {
            id
            username
            email
            token
          }
        }
      `,
      variables: {
        username: "alice",
        password: "Password1!",
      },
    });

    await server.stop();
    const result = getSingleResult(response);

    expect(result.errors).toBeUndefined();
    expect(result.data?.login).toEqual({
      id: "user-1",
      username: "alice",
      email: "alice@example.com",
      token: "signed-token",
    });
    expect(compareMock).toHaveBeenCalledWith("Password1!", "hashed-password");
  });

  describe("account privacy and identity", () => {
    const alice = {
      id: "507f1f77bcf86cd799439011",
      email: "alice@example.test",
      username: "alice-new",
      createdAt: "2026-04-23T00:00:00.000Z",
      profilePicture: "ade",
      preferredLanguage: "pt",
    };
    const signedInRequest = {
      headers: { authorization: "Bearer existing-session" },
    } as Request;
    const profileQuery = `
      query PublicProfiles($id: ID!) {
        getUser(username: "alice-new") { id username email token preferredLanguage }
        getUserById(id: $id) { id username email }
        getUsers { id email }
      }
    `;

    beforeEach(() => {
      findOneMock.mockResolvedValue(alice);
      findByIdMock.mockResolvedValue(alice);
      findMock.mockResolvedValue([alice]);
    });

    it.each(["anonymous", "another account"])("keeps private fields out of profiles for %s", async (viewer) => {
      verifyMock.mockReturnValue({
        id: "507f1f77bcf86cd799439022",
        username: "other-account",
      });

      const { createApolloServer } = await import("../../server");
      const server = createApolloServer();
      const response = await server.executeOperation(
        { query: profileQuery, variables: { id: alice.id } },
        { contextValue: viewer === "anonymous" ? {} : { req: signedInRequest } },
      );
      await server.stop();
      const result = getSingleResult(response);

      expect(result.errors).toBeUndefined();
      expect(result.data).toEqual({
        getUser: {
          id: alice.id,
          username: alice.username,
          email: null,
          token: null,
          preferredLanguage: null,
        },
        getUserById: { id: alice.id, username: alice.username, email: null },
        getUsers: [{ id: alice.id, email: null }],
      });
    });

    it("resolves the signed-in account by ID even if the token has the old username", async () => {
      verifyMock.mockReturnValue({ id: alice.id, username: "alice-old" });
      const { createApolloServer } = await import("../../server");
      const server = createApolloServer();
      const response = await server.executeOperation(
        { query: "{ me { id username email preferredLanguage } }" },
        { contextValue: { req: signedInRequest } },
      );
      await server.stop();
      const result = getSingleResult(response);

      expect(result.errors).toBeUndefined();
      expect(result.data?.me).toEqual({
        id: alice.id,
        username: alice.username,
        email: alice.email,
        preferredLanguage: alice.preferredLanguage,
      });
      expect(findByIdMock).toHaveBeenCalledWith(alice.id);
      expect(findOneMock).not.toHaveBeenCalled();
    });

    it("renames the authenticated account and returns its updated session", async () => {
      const account = { ...alice, password: "current-hash", save: saveMock };
      verifyMock.mockReturnValue({ id: alice.id, username: "alice-old" });
      compareMock.mockResolvedValue(true);
      findByIdMock.mockResolvedValue(account);
      findOneMock.mockResolvedValueOnce(null);
      saveMock.mockResolvedValue(account);
      signMock.mockReturnValue("updated-session");
      const { createApolloServer } = await import("../../server");
      const server = createApolloServer();
      const response = await server.executeOperation({
        query: `mutation Rename($input: UpdateProfileInput!) {
          updateUser(updateProfileInput: $input) { id username email token }
        }`,
        variables: {
          input: {
            oldUsername: "alice-old",
            newUsername: "alice-renamed",
            email: alice.email,
            oldPassword: "CurrentPassword1!",
            newPassword: "",
            confirmPassword: "",
            profilePicture: alice.profilePicture,
          },
        },
      }, { contextValue: { req: signedInRequest } });
      await server.stop();
      const result = getSingleResult(response);

      expect(result.errors).toBeUndefined();
      expect(result.data?.updateUser).toEqual({
        id: alice.id,
        username: "alice-renamed",
        email: alice.email,
        token: "updated-session",
      });
      expect(findByIdMock).toHaveBeenCalledWith(alice.id);
      expect(compareMock).toHaveBeenCalledWith("CurrentPassword1!", "current-hash");
      expect(saveMock).toHaveBeenCalledOnce();
    });

    it("saves Spanish through both authenticated account settings paths", async () => {
      const account = { ...alice, password: "current-hash", save: saveMock };
      verifyMock.mockReturnValue({ id: alice.id, username: alice.username });
      compareMock.mockResolvedValue(true);
      findByIdMock.mockResolvedValue(account);
      saveMock.mockResolvedValue(account);
      signMock.mockReturnValue("updated-session");
      const { createApolloServer } = await import("../../server");
      const server = createApolloServer();
      const options = { contextValue: { req: signedInRequest } };
      try {
        const response = await server.executeOperation({
          query: `mutation SetLanguage($lang: String!) {
            updatePreferredLanguage(preferredLanguage: $lang) { id preferredLanguage }
          }`,
          variables: { lang: "es" },
        }, options);
        const result = getSingleResult(response);
        expect(result.errors).toBeUndefined();
        expect(result.data?.updatePreferredLanguage).toEqual({ id: alice.id, preferredLanguage: "es" });

        account.preferredLanguage = "pt";
        const profile = await server.executeOperation({
          query: `mutation SetProfile($input: UpdateProfileInput!) {
            updateUser(updateProfileInput: $input) { id preferredLanguage }
          }`,
          variables: {
            input: {
              oldUsername: alice.username,
              newUsername: "",
              email: alice.email,
              oldPassword: "CurrentPassword1!",
              newPassword: "",
              confirmPassword: "",
              profilePicture: alice.profilePicture,
              preferredLanguage: "es",
            },
          },
        }, options);
        const profileResult = getSingleResult(profile);
        expect(profileResult.errors).toBeUndefined();
        expect(profileResult.data?.updateUser).toEqual({ id: alice.id, preferredLanguage: "es" });
        expect(account.preferredLanguage).toBe("es");
        expect(saveMock).toHaveBeenCalledTimes(2);
      } finally {
        await server.stop();
      }
    });

    it("preserves email when the owner opens their own profile", async () => {
      verifyMock.mockReturnValue({ id: alice.id, username: "alice-old" });
      const { createApolloServer } = await import("../../server");
      const server = createApolloServer();
      const response = await server.executeOperation(
        { query: profileQuery, variables: { id: alice.id } },
        { contextValue: { req: signedInRequest } },
      );
      await server.stop();
      const result = getSingleResult(response);

      expect(result.errors).toBeUndefined();
      expect(result.data?.getUser).toMatchObject({
        id: alice.id,
        email: alice.email,
        preferredLanguage: alice.preferredLanguage,
      });
    });
  });

  it("returns the same password reset response for unknown emails", async () => {
    findOneMock.mockResolvedValue(null);

    const { createApolloServer } = await import("../../server");
    const server = createApolloServer();

    const response = await server.executeOperation({
      query: `
        mutation RequestPasswordReset($email: String!) {
          requestPasswordReset(email: $email) {
            success
            message
          }
        }
      `,
      variables: {
        email: "missing@example.com",
      },
      http: {
        headers: new Headers({
          "x-forwarded-for": "203.0.113.10",
        }),
      },
    });

    await server.stop();
    const result = getSingleResult(response);

    expect(result.errors).toBeUndefined();
    expect(result.data?.requestPasswordReset).toEqual({
      success: true,
      message:
        "If an account exists for that email, a password reset link has been sent.",
    });
    expect(sendEmailMock).not.toHaveBeenCalled();
  });

  it.each([
    { language: undefined, subject: "Reset your Hey World password", link: "Reset your password" },
    { language: "pt", subject: "Reset your Hey World password", link: "Reset your password" },
    { language: "es", subject: "Restablece tu contraseña de Hey World", link: "Restablecer contraseña" },
  ])("sends the password reset email for $language without changing the public response", async ({ language, subject, link }) => {
    const saveUserMock = vi.fn().mockResolvedValue(undefined);
    findOneMock.mockResolvedValue({
      email: "alice@example.com",
      preferredLanguage: language,
      passwordResetRequestedAt: null,
      passwordResetRequestCount: 0,
      save: saveUserMock,
    });
    sendEmailMock.mockResolvedValue({ id: "email-1" });

    const { createApolloServer } = await import("../../server");
    const server = createApolloServer();

    const response = await server.executeOperation({
      query: `
        mutation RequestPasswordReset($email: String!) {
          requestPasswordReset(email: $email) {
            success
            message
          }
        }
      `,
      variables: {
        email: "alice@example.com",
      },
      http: {
        headers: new Headers({
          "x-forwarded-for": "203.0.113.11",
        }),
      },
    });

    await server.stop();
    const result = getSingleResult(response);

    expect(result.errors).toBeUndefined();
    expect(result.data?.requestPasswordReset).toEqual({
      success: true,
      message:
        "If an account exists for that email, a password reset link has been sent.",
    });
    expect(sendEmailMock).toHaveBeenCalledExactlyOnceWith({
      to: "alice@example.com",
      subject,
      html: expect.stringContaining(link),
    });
    expect(sendEmailMock.mock.calls[0][0].html).toMatch(/\/reset-password\?token=[0-9a-f]{64}/);
    expect(saveUserMock).toHaveBeenCalledTimes(1);
  });

  it("resets a password when presented with a valid token", async () => {
    const saveUserMock = vi.fn().mockResolvedValue(undefined);
    hashMock.mockResolvedValue("hashed-new-password");
    findOneMock.mockResolvedValue({
      passwordResetExpiresAt: "3026-04-23T00:00:00.000Z",
      save: saveUserMock,
    });

    const { createApolloServer } = await import("../../server");
    const server = createApolloServer();

    const response = await server.executeOperation({
      query: `
        mutation ResetPassword(
          $token: String!
          $password: String!
          $confirmPassword: String!
        ) {
          resetPassword(
            token: $token
            password: $password
            confirmPassword: $confirmPassword
          ) {
            success
            message
          }
        }
      `,
      variables: {
        token: "valid-token",
        password: "Password1!",
        confirmPassword: "Password1!",
      },
    });

    await server.stop();
    const result = getSingleResult(response);

    expect(result.errors).toBeUndefined();
    expect(result.data?.resetPassword).toEqual({
      success: true,
      message: "Your password has been reset. You can now log in with the new password.",
    });
    expect(hashMock).toHaveBeenCalledWith("Password1!", 12);
    expect(saveUserMock).toHaveBeenCalledTimes(1);
  });
});
