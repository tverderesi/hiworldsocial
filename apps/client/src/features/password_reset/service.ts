import type { ApolloClient, TypedDocumentNode } from "@apollo/client";
import gql from "graphql-tag";
import { getGraphQLErrors } from "../../util/errors";
import { readConfirmation, readFieldErrors, type Feedback } from "./entities/request";

export const REQUEST_PASSWORD_RESET: TypedDocumentNode<unknown, { email: string }> = gql`
  mutation RequestPasswordReset($email: String!) {
    requestPasswordReset(email: $email) {
      success
      message
    }
  }
`;

export async function requestPasswordReset(
  client: Pick<ApolloClient, "mutate">,
  email: string,
): Promise<Feedback> {
  try {
    const { data } = await client.mutate({ mutation: REQUEST_PASSWORD_RESET, variables: { email } });
    return readConfirmation(data) ?? { kind: "failed", errors: {} };
  } catch (error: unknown) {
    return { kind: "failed", errors: readFieldErrors(getGraphQLErrors(error)) };
  }
}
