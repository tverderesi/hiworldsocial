import type { ApolloClient, TypedDocumentNode } from "@apollo/client";
import gql from "graphql-tag";
import { z } from "zod";
import type { SupportedLanguage } from "../../i18n";
import { sessionUser } from "../../entities/authenticated-account";

export const UPDATE_PREFERRED_LANGUAGE: TypedDocumentNode<unknown, { preferredLanguage: SupportedLanguage }> = gql`
  mutation UpdatePreferredLanguage($preferredLanguage: String!) {
    updatePreferredLanguage(preferredLanguage: $preferredLanguage) {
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

const response = z.object({ updatePreferredLanguage: sessionUser });

export async function requestLanguageUpdate(client: Pick<ApolloClient, "mutate">, preferredLanguage: SupportedLanguage) {
  const { data } = await client.mutate({ mutation: UPDATE_PREFERRED_LANGUAGE, variables: { preferredLanguage } });
  return response.parse(data).updatePreferredLanguage;
}
