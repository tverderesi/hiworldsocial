import { ApolloClient, ApolloLink, InMemoryCache, Observable } from "@apollo/client";
import { ApolloProvider } from "@apollo/client/react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { buildSchema, executeSync } from "graphql";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { AuthContext, type AuthUser } from "../context/auth";
import schemaText from "../graphql/schema.graphql?raw";
import "../i18n";
import Home from "../pages/Home";
import SinglePost from "../pages/SinglePost";

const schema = buildSchema(schemaText);
const viewer: AuthUser = {
  id: "viewer",
  username: "reader",
  email: "reader@example.test",
  createdAt: "2026-01-02T00:00:00Z",
  profilePicture: "chris",
};

describe("post likes", () => {
  it.each(["/", "/posts/post-1"])("toggles the like in place on %s", async (route) => {
    const user = userEvent.setup();
    const post = {
      id: "post-1",
      body: "A test post",
      username: "author",
      profilePicture: "chris",
      createdAt: viewer.createdAt,
      commentCount: 0,
      comments: [],
    };
    let liked = false;
    let reads = 0;
    let writes = 0;
    const snapshot = () => ({
      ...post,
      likeCount: Number(liked),
      likes: liked ? [{ ...viewer, id: "like-1" }] : [],
    });
    const getPost = () => {
      reads++;
      return snapshot();
    };
    const client = new ApolloClient({
      cache: new InMemoryCache(),
      // Execute real selection sets so the server only returns requested fields.
      link: new ApolloLink((operation) => new Observable((observer) => {
        observer.next(executeSync({
          schema,
          document: operation.query,
          operationName: operation.operationName,
          variableValues: operation.variables,
          rootValue: {
            getPosts: () => [getPost()],
            getPost,
            likePost: ({ postId }: { postId: string }) => {
              expect(postId).toBe(post.id);
              writes++;
              liked = !liked;
              return snapshot();
            },
          },
        }));
        observer.complete();
      })),
    });

    render(
      <ApolloProvider client={client}>
        <AuthContext.Provider value={{ user: viewer, authLoading: false, login() {}, logout() {} }}>
          <MemoryRouter initialEntries={[route]}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/posts/:id" element={<SinglePost />} />
            </Routes>
          </MemoryRouter>
        </AuthContext.Provider>
      </ApolloProvider>,
    );

    const button = await screen.findByRole("button", { name: "Like Post" });
    expect(button).toHaveAttribute("type", "button");
    expect(button).toHaveAttribute("aria-pressed", "false");

    await user.click(button);
    await waitFor(() => expect(button).toHaveAttribute("aria-pressed", "true"));
    expect(button).toHaveFocus();
    if (route === "/") {
      expect(button.parentElement).toHaveTextContent("1");
    } else {
      expect(screen.getByText("You liked this.")).toBeInTheDocument();
    }

    await user.keyboard(" ");
    await waitFor(() => expect(button).toHaveAttribute("aria-pressed", "false"));
    expect(button).toHaveFocus();
    expect(screen.getByText(post.body)).toBeInTheDocument();
    expect(writes).toBe(2);
    expect(reads).toBe(1);
  });
});
