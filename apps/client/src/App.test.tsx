import { InMemoryCache } from "@apollo/client";
import { MockedProvider, type MockedResponse } from "@apollo/client/testing/react";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import App from "./App";
import "./i18n";
import { FETCH_POSTS_QUERY } from "./features/posts/feed-service";
import { DELETE_POST } from "./features/posts/delete-post-service";
import { CREATE_POST_MUTATION } from "./features/posts/create-post-service";
import { GET_POST } from "./features/posts/detail-service";
import { GET_USER_BY_ID_QUERY } from "./features/profile/id-service";
import { GET_USER_QUERY } from "./features/profile/username-service";
import { LOGIN_USER } from "./features/session/login-service";
import { ME_QUERY } from "./features/session/me-service";
import { UPDATE_USER_MUTATION } from "./features/profile/edit-service";

const postPath = "/posts/post-1";
const profilePath = "/profile/editprofile";
const createdAt = "2026-01-01T00:00:00.000Z";
const viewer = {
  __typename: "User",
  id: "viewer",
  username: "current-author",
  email: "owner@example.test",
  profilePicture: "chris",
  preferredLanguage: "en",
  createdAt,
};
const liker = {
  __typename: "Like",
  id: "like-1",
  username: "neighbor",
  profilePicture: "chris",
  createdAt,
};
const post = {
  __typename: "Post",
  id: "post-1",
  ownerId: viewer.id,
  username: "old-author",
  body: "A post from before the rename",
  profilePicture: "chris",
  createdAt,
  likes: [liker],
  likeCount: 1,
  comments: [
    {
      __typename: "Comment",
      id: "owned-comment",
      ownerId: viewer.id,
      username: "old-author",
      profilePicture: "chris",
      body: "An owned comment from before the rename",
      createdAt,
    },
    {
      __typename: "Comment",
      id: "legacy-comment",
      ownerId: null,
      username: viewer.username,
      profilePicture: "chris",
      body: "A legacy comment with the same username",
      createdAt,
    },
  ],
  commentCount: 2,
};

function openApp(path: string, mocks: MockedResponse[], cache?: InMemoryCache) {
  window.history.replaceState({}, "", path);
  const user = userEvent.setup();
  render(
    <MockedProvider mocks={mocks} cache={cache}>
      <App />
    </MockedProvider>,
  );
  return user;
}

function me(signedIn = true): MockedResponse {
  return { request: { query: ME_QUERY }, result: { data: { me: signedIn ? viewer : null } }, delay: 40 };
}

function getPost(): MockedResponse {
  return { request: { query: GET_POST, variables: { postId: post.id } }, result: { data: { getPost: post } } };
}

const publicAuthor: MockedResponse = {
  request: { query: GET_USER_BY_ID_QUERY, variables: { id: viewer.id } },
  result: {
    data: {
      getUserById: {
        __typename: "User", id: viewer.id, username: viewer.username,
        profilePicture: viewer.profilePicture, createdAt: viewer.createdAt,
      },
    },
  },
};
const publicLiker: MockedResponse = {
  request: { query: GET_USER_QUERY, variables: { username: liker.username } },
  result: {
    data: {
      getUser: {
        __typename: "User", id: "liker-user", username: liker.username,
        profilePicture: liker.profilePicture, createdAt: liker.createdAt,
      },
    },
  },
};

describe("profile routes", () => {
  it("waits for the session on a direct edit-profile load", async () => {
    openApp(profilePath, [me()]);
    expect(screen.getByRole("status")).toBeInTheDocument();
    expect(window.location.pathname).toBe(profilePath);
    expect(await screen.findByRole("heading", { name: "Edit Profile" })).toBeInTheDocument();
    expect(screen.getByLabelText("E-mail")).toHaveValue(viewer.email);
    expect(window.location.pathname).toBe(profilePath);
  });

  it("sends a guest to login and returns to the requested edit page", async () => {
    const user = openApp(profilePath, [
      me(false),
      {
        request: { query: LOGIN_USER, variables: { username: viewer.username, password: "a-test-password" } },
        result: { data: { login: { ...viewer, token: null } } },
      },
    ]);

    await screen.findByRole("heading", { name: "login" });
    expect(window.location.pathname).toBe("/login");
    await user.type(screen.getByLabelText("Username"), viewer.username);
    await user.type(screen.getByLabelText("Password"), "a-test-password");
    await user.click(screen.getByRole("button", { name: "login" }));
    expect(await screen.findByRole("heading", { name: "Edit Profile" })).toBeInTheDocument();
    expect(window.location.pathname).toBe(profilePath);
  });

  it("opens author and liker profiles over the post and supports Back", async () => {
    const user = openApp(postPath, [me(false), getPost(), publicAuthor, publicLiker]);
    await user.click(await screen.findByRole("link", { name: post.username }));
    expect(window.location.pathname).toBe(`${postPath}/profile/by-id/${viewer.id}`);
    expect(await screen.findByRole("dialog", { name: viewer.username })).toBeInTheDocument();

    window.history.back();
    await waitFor(() => expect(window.location.pathname).toBe(postPath));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());

    await user.click(screen.getByRole("link", { name: liker.username }));
    expect(await screen.findByRole("dialog", { name: liker.username })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Close" }));
    await waitFor(() => expect(window.location.pathname).toBe(postPath));
    expect(screen.getByText(post.body)).toBeInTheDocument();
  });

  it("closes a directly loaded profile link back to the parent post", async () => {
    const user = openApp(`${postPath}/profile/${liker.username}`, [me(false), getPost(), publicLiker]);
    const dialog = await screen.findByRole("dialog", { name: liker.username });
    await user.click(within(dialog).getByRole("button", { name: "Close" }));
    await waitFor(() => expect(window.location.pathname).toBe(postPath));
    expect(screen.getByText(post.body)).toBeInTheDocument();
  });
});

describe("post and comment deletion", () => {
  it("shows comment deletion by owner ID, not matching username", async () => {
    openApp(postPath, [me(), getPost()]);
    expect(await screen.findByRole("button", { name: "Delete post" })).toBeInTheDocument();
    const [deleteComment] = screen.getAllByRole("button", { name: "Delete comment" });
    expect(screen.getAllByRole("button", { name: "Delete comment" })).toHaveLength(1);
    expect(deleteComment.closest(".comment")).toHaveTextContent("An owned comment from before the rename");
  });

  it("keeps the post on failure and clears both cache views on success", async () => {
    const cache = new InMemoryCache();
    cache.writeQuery({ query: FETCH_POSTS_QUERY, data: { getPosts: [post] } });
    cache.writeQuery({ query: GET_POST, variables: { postId: post.id }, data: { getPost: post } });
    const mutation = { query: DELETE_POST, variables: { postId: post.id } };
    const user = openApp(postPath, [
      me(),
      { request: mutation, error: new Error("Request failed") },
      { request: mutation, result: { data: { deletePost: "Deleted" } } },
    ], cache);
    async function confirmDeletion() {
      await user.click(await screen.findByRole("button", { name: "Delete post" }));
      const dialog = screen.getByRole("alertdialog");
      await user.click(within(dialog).getByRole("button", { name: "Confirm" }));
    }

    await confirmDeletion();
    expect(await screen.findByRole("alert")).toHaveTextContent("Could not delete.");
    expect(window.location.pathname).toBe(postPath);
    expect(screen.getByText(post.body)).toBeInTheDocument();

    await confirmDeletion();
    await waitFor(() => expect(window.location.pathname).toBe("/"));
    expect(screen.queryByText(post.body)).not.toBeInTheDocument();
    expect(cache.readQuery({ query: FETCH_POSTS_QUERY })).toEqual({ getPosts: [] });
    expect(cache.readQuery({ query: GET_POST, variables: { postId: post.id } })).toEqual({ getPost: null });
    expect(cache.extract()[`Post:${post.id}`]).toBeUndefined();
  });
});

describe("post reads through the public routes", () => {
  it("loads the feed and opens a canonical post detail with the existing links", async () => {
    const user = openApp("/", [
      me(false),
      { request: { query: FETCH_POSTS_QUERY }, result: { data: { getPosts: [null, post] } }, delay: 80 },
      getPost(),
    ]);
    expect(screen.getByRole("heading", { name: "Loading posts" })).toBeInTheDocument();
    expect(await screen.findByText(post.body)).toBeInTheDocument();
    await user.click(document.querySelector<HTMLAnchorElement>(`a.meta[href="${postPath}"]`)!);
    expect(await screen.findByText("An owned comment from before the rename")).toBeInTheDocument();
    expect(window.location.pathname).toBe(postPath);
    expect(screen.queryByRole("button", { name: "Delete post" })).not.toBeInTheDocument();
  });

  it("renders the original missing-post state for a failed detail read", async () => {
    openApp(postPath, [
      me(false),
      { request: { query: GET_POST, variables: { postId: post.id } }, error: new Error("Not found") },
    ]);
    expect(await screen.findByRole("heading", { name: "Error! No post could be found." })).toBeInTheDocument();
  });
});

describe("feature post composition", () => {
  it("preserves the unsent draft after a rejection, then adds the saved post once", async () => {
    const body = "New post from the fixture";
    const submitted = { query: CREATE_POST_MUTATION, variables: { body } };
    const created = { ...post, id: "created", body, comments: [], likes: [], commentCount: 0, likeCount: 0 };
    const user = openApp("/", [
      me(),
      { request: { query: FETCH_POSTS_QUERY }, result: { data: { getPosts: [post] } } },
      { request: submitted, error: new Error("Try again") },
      { request: submitted, result: { data: { createPost: created } } },
    ]);
    const field = await screen.findByRole("textbox", { name: "Say hi to the World!" });
    await user.type(field, body);
    const submit = screen.getByRole("button", { name: "Send" });
    await user.click(submit);
    expect(await screen.findByText("Try again!")).toBeInTheDocument();
    expect(field).toHaveValue(body);
    await user.click(submit);
    await waitFor(() => expect(field).toHaveValue(""));
    expect(screen.getAllByText(body)).toHaveLength(1);
    expect(screen.getByText(post.body)).toBeInTheDocument();
  });
});

describe("feature-owned login", () => {
  it("does not establish a session after a malformed reply and permits a retry", async () => {
    const request = {
      query: LOGIN_USER,
      variables: { username: viewer.username, password: "a-test-password" },
    };
    const user = openApp("/login", [
      me(false),
      { request, result: { data: { login: { ...viewer, id: "", token: "fixture-but-invalid" } } } },
      { request, result: { data: { login: { ...viewer, token: null } } } },
      { request: { query: FETCH_POSTS_QUERY }, result: { data: { getPosts: [] } } },
    ]);
    const username = await screen.findByLabelText("Username");
    const password = screen.getByLabelText("Password");
    await user.type(username, viewer.username);
    await user.type(password, request.variables.password);
    const submit = screen.getByRole("button", { name: "login" });
    await user.click(submit);

    expect(await screen.findByRole("alert")).toHaveTextContent("Something went wrong. Please try again.");
    expect(username).toHaveValue(viewer.username);
    expect(window.location.pathname).toBe("/login");
    expect(window.localStorage.getItem("authToken")).toBeNull();

    await user.click(submit);
    expect(await screen.findByRole("heading", { name: "Recent Posts" })).toBeInTheDocument();
  });
});

describe("feature-owned profile editing", () => {
  it("rejects a reply for another identity and retries the same edits for the signed-in account", async () => {
    const changedUsername = "fixture-edited";
    const request = {
      query: UPDATE_USER_MUTATION,
      variables: {
        updateProfileInput: {
          oldUsername: viewer.username, newUsername: changedUsername, email: viewer.email,
          oldPassword: "", newPassword: "", confirmPassword: "",
          profilePicture: viewer.profilePicture, preferredLanguage: "en",
        },
      },
    };
    const user = openApp(profilePath, [
      me(),
      { request, result: { data: { updateUser: { ...viewer, id: "different-id", username: "not-your-account", token: "not-valid-for-you" } } } },
      { request, result: { data: { updateUser: { ...viewer, username: changedUsername, token: null } } } },
      { request: { query: FETCH_POSTS_QUERY }, result: { data: { getPosts: [] } } },
    ]);
    const name = await screen.findByLabelText(/New Username/);
    await user.type(name, changedUsername);
    await user.click(screen.getByRole("button", { name: "Save Changes" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Something went wrong. Please try again.");
    expect(screen.getByLabelText(/New Username/)).toHaveValue(changedUsername);
    expect(window.location.pathname).toBe(profilePath);
    expect(window.localStorage.getItem("authToken")).toBeNull();
    await user.click(screen.getByRole("button", { name: "Save Changes" }));
    expect(await screen.findByRole("heading", { name: "Recent Posts" })).toBeInTheDocument();
  });
});
