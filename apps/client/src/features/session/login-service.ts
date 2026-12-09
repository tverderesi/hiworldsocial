import type { ApolloClient, TypedDocumentNode } from "@apollo/client";
import gql from "graphql-tag";
import { loginInput, loginResponse, type LoginInput } from "./entities/credentials";

export const LOGIN_USER: TypedDocumentNode<unknown, LoginInput> = gql`
  mutation ($username: String!, $password: String!) {
    login(username: $username, password: $password) {
      id
      email
      username
      createdAt
      profilePicture
      preferredLanguage
      token
    }
  }
`;

export async function requestLogin(client: Pick<ApolloClient, "mutate">, input: LoginInput) {
  const { data } = await client.mutate({ mutation: LOGIN_USER, variables: loginInput.parse(input) });
  return loginResponse.parse(data).login;
}
