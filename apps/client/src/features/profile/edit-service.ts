import type { ApolloClient, TypedDocumentNode } from "@apollo/client";
import gql from "graphql-tag";
import { editProfile, editProfileResponse, type EditProfileInput } from "./entities/edit-profile";

export const UPDATE_USER_MUTATION: TypedDocumentNode<unknown, { updateProfileInput: EditProfileInput }> = gql`
  mutation Mutation($updateProfileInput: UpdateProfileInput!) {
    updateUser(updateProfileInput: $updateProfileInput) {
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

export async function requestProfileUpdate(client: Pick<ApolloClient, "mutate">, input: EditProfileInput) {
  const { data } = await client.mutate({ mutation: UPDATE_USER_MUTATION, variables: { updateProfileInput: editProfile.parse(input) } });
  return editProfileResponse.parse(data).updateUser;
}
