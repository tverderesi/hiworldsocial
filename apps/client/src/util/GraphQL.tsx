import gql from "graphql-tag";

export { LOGIN_USER } from "../features/session/login-service";

export { REGISTER_USER } from "../features/session/register-service";

export { GET_USER_QUERY } from "../features/profile/username-service";
export { GET_USER_BY_ID_QUERY } from "../features/profile/id-service";

export const UPDATE_USER_MUTATION = gql`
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

export const UPDATE_PREFERRED_LANGUAGE = gql`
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

export { ME_QUERY } from "../features/session/me-service";

export const LOGOUT_USER = gql`
  mutation Logout {
    logout
  }
`;
