import type { ApolloClient, TypedDocumentNode } from "@apollo/client";
import gql from "graphql-tag";

export const CREATE_POST_MUTATION: TypedDocumentNode<unknown, { body: string }> = gql`
  mutation CreatePost($body: String!) {
    createPost(body: $body) {
      id
      ownerId
      body
      createdAt
      username
      commentCount
      likeCount
      comments {
        id
        ownerId
        createdAt
        username
        body
        profilePicture
      }
      likes {
        id
        createdAt
        profilePicture
      }
      profilePicture
    }
  }
`;

import { createPostResult } from "./entities/write";

export async function createPost(client: Pick<ApolloClient, "mutate">, body: string) {
  const { data } = await client.mutate({
    mutation: CREATE_POST_MUTATION,
    variables: { body },
    update(cache, result) {
      const parsed = createPostResult.safeParse(result.data);
      if (!parsed.success) return;
      const { id } = parsed.data.createPost;
      const cacheId = cache.identify({ __typename: "Post", id });
      if (!cacheId) return;
      const reference = { __ref: cacheId };
      cache.modify({
        fields: {
          getPosts(posts, { readField }) {
            if (!Array.isArray(posts)) return [reference];
            return [reference, ...posts.filter((post) => !post || readField("id", post) !== id)];
          },
        },
      });
    },
  });
  createPostResult.parse(data);
}
