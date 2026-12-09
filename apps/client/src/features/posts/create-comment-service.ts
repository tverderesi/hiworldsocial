import type { ApolloClient, TypedDocumentNode } from "@apollo/client";
import gql from "graphql-tag";

export const CREATE_COMMENT_MUTATION: TypedDocumentNode<unknown, { postId: string; body: string }> = gql`
  mutation CreateComment($postId: String!, $body: String!) {
    createComment(postId: $postId, body: $body) {
      id
      ownerId
      body
      createdAt
      username
      comments {
        id
        ownerId
        username
        createdAt
        body
        profilePicture
      }
      likes {
        id
        createdAt
        username
        profilePicture
      }
      likeCount
      commentCount
    }
  }
`;

import { createCommentResult } from "./entities/write";

export async function createComment(client: Pick<ApolloClient, "mutate">, postId: string, body: string) {
  const { data } = await client.mutate({ mutation: CREATE_COMMENT_MUTATION, variables: { postId, body } });
  if (createCommentResult.parse(data).createComment.id !== postId) {
    throw new Error("Comment response returned a different post.");
  }
}
