import type { ApolloClient, TypedDocumentNode } from "@apollo/client";
import { CombinedGraphQLErrors } from "@apollo/client/errors";
import gql from "graphql-tag";
import { readCompletion, readCompletionErrors, type CompletionFeedback } from "./entities/completion";

type CompletionInput = {
  token: string;
  password: string;
  confirmPassword: string;
};

export const RESET_PASSWORD: TypedDocumentNode<unknown, CompletionInput> = gql`
  mutation ResetPassword($token: String!, $password: String!, $confirmPassword: String!) {
    resetPassword(token: $token, password: $password, confirmPassword: $confirmPassword) {
      success
      message
    }
  }
`;

export async function completePasswordReset(
  client: Pick<ApolloClient, "mutate">,
  variables: CompletionInput,
): Promise<CompletionFeedback> {
  try {
    const { data } = await client.mutate({
      mutation: RESET_PASSWORD,
      variables,
      fetchPolicy: "no-cache",
    });
    return readCompletion(data) ?? { kind: "failed", errors: {} };
  } catch (error: unknown) {
    const details = CombinedGraphQLErrors.is(error) ? error.errors[0]?.extensions?.errors : undefined;
    return { kind: "failed", errors: readCompletionErrors(details) };
  }
}
