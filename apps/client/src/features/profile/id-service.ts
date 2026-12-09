import type { TypedDocumentNode } from "@apollo/client";
import gql from "graphql-tag";
import { z } from "zod";
import { publicProfile } from "./entities/public-profile";

export const GET_USER_BY_ID_QUERY: TypedDocumentNode<unknown, { id: string }> = gql`
  query GetUserById($id: ID!) {
    getUserById(id: $id) {
      id
      username
      createdAt
      profilePicture
    }
  }
`;

const response = z.object({ getUserById: publicProfile.nullable() });

export function readById(data: unknown) {
  const parsed = response.safeParse(data);
  return parsed.success ? parsed.data.getUserById : null;
}
