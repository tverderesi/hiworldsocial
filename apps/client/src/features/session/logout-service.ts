import type { ApolloClient, TypedDocumentNode } from "@apollo/client";
import gql from "graphql-tag";
import { z } from "zod";

export const LOGOUT_USER: TypedDocumentNode<unknown, Record<string, never>> = gql`
  mutation Logout {
    logout
  }
`;

const response = z.object({ logout: z.boolean() });

export async function requestLogout(client: Pick<ApolloClient, "mutate">) {
  const { data } = await client.mutate({ mutation: LOGOUT_USER });
  return response.parse(data);
}
