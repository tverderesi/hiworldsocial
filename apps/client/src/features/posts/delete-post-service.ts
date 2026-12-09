import type { ApolloClient, TypedDocumentNode } from "@apollo/client";
import gql from "graphql-tag";

export const DELETE_POST: TypedDocumentNode<unknown, { postId: string }> = gql`
  mutation DeletePost($postId: ID!) {
    deletePost(postId: $postId)
  }
`;

import { deletePostResult } from "./entities/write";
import { GET_POST } from "./detail-service";

export async function deletePost(client: Pick<ApolloClient, "mutate" | "cache">, postId: string) {
  const { data } = await client.mutate({ mutation: DELETE_POST, variables: { postId } });
  deletePostResult.parse(data);
  client.cache.batch({
    update(cache) {
      cache.modify({
        fields: {
          getPosts(posts, { readField }) {
            return Array.isArray(posts) ? posts.filter((post) => !post || readField("id", post) !== postId) : posts;
          },
        },
      });
      // Keep a known-null result instead of turning the deletion into a network read.
      cache.writeQuery({ query: GET_POST, variables: { postId }, data: { getPost: null } });
      cache.evict({ id: cache.identify({ __typename: "Post", id: postId }) });
      cache.gc();
    },
  });
}
