import type { TypedDocumentNode } from "@apollo/client";
import gql from "graphql-tag";
import { detailResponse } from "./entities/read";

export const GET_POST: TypedDocumentNode<unknown, { postId: string }> = gql`
  query GetPost($postId: ID!) {
    getPost(postId: $postId) {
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

export function readPost(data: unknown) {
  const parsed = detailResponse.safeParse(data);
  return parsed.success ? parsed.data : null;
}
