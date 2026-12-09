import type { ApolloClient, TypedDocumentNode } from "@apollo/client";
import gql from "graphql-tag";
import { registerInput, registerResponse, type RegisterInput } from "./entities/credentials";

export const REGISTER_USER: TypedDocumentNode<unknown, { registerInput: RegisterInput }> = gql`
  mutation Register($registerInput: RegisterInput!) {
    register(registerInput: $registerInput) {
      id
      username
      email
      createdAt
      profilePicture
      preferredLanguage
      token
    }
  }
`;

export async function requestRegistration(client: Pick<ApolloClient, "mutate">, input: RegisterInput) {
  const { data } = await client.mutate({ mutation: REGISTER_USER, variables: { registerInput: registerInput.parse(input) } });
  return registerResponse.parse(data).register;
}
