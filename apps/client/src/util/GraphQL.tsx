import gql from "graphql-tag";

export const LOGIN_USER = gql`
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

export const REGISTER_USER = gql`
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
