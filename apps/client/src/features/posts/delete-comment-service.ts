import type { ApolloClient, TypedDocumentNode } from "@apollo/client";
import gql from "graphql-tag";

export const DELETE_COMMENT_MUTATION: TypedDocumentNode<unknown, { postId: string; commentId: string }> = gql`
  mutation DeleteComment($postId: String!, $commentId: String!) {
    deleteComment(postId: $postId, commentId: $commentId) {
      id
      ownerId
      body
      createdAt
      username
      profilePicture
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

import { deleteCommentResult } from "./entities/write";

export async function deleteComment(client: Pick<ApolloClient, "mutate">, postId: string, commentId: string) {
  const { data } = await client.mutate({ mutation: DELETE_COMMENT_MUTATION, variables: { postId, commentId } });
  if (deleteCommentResult.parse(data).deleteComment.id !== postId) {
    throw new Error("Comment response returned a different post.");
  }
}
