import type { TypedDocumentNode } from "@apollo/client";
import gql from "graphql-tag";
import { z } from "zod";
import { publicProfile } from "./entities/public-profile";

export const GET_USER_QUERY: TypedDocumentNode<unknown, { username: string }> = gql`
  query GetUser($username: String!) {
    getUser(username: $username) {
      id
      username
      createdAt
      profilePicture
    }
  }
`;

const response = z.object({ getUser: publicProfile.nullable() });

export function readByUsername(data: unknown) {
  const parsed = response.safeParse(data);
  return parsed.success ? parsed.data.getUser : null;
}
