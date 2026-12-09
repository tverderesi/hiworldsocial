import type { TypedDocumentNode } from "@apollo/client";
import gql from "graphql-tag";
import { sessionResponse, type SessionUser } from "./entities/session";

export const ME_QUERY: TypedDocumentNode<unknown, Record<string, never>> = gql`
  query Me {
    me {
      id
      username
      email
      createdAt
      profilePicture
      preferredLanguage
    }
  }
`;

export function readSession(data: unknown): SessionUser | null {
  const parsed = sessionResponse.safeParse(data);
  return parsed.success ? parsed.data.me : null;
}
