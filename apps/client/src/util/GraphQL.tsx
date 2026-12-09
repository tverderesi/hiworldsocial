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

export const GET_USER_QUERY = gql`
  query GetUser($username: String!) {
    getUser(username: $username) {
      id
      username
      createdAt
      profilePicture
    }
  }
`;

export const GET_USER_BY_ID_QUERY = gql`
  query GetUserById($id: ID!) {
    getUserById(id: $id) {
      id
      username
      createdAt
      profilePicture
    }
  }
`;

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

export const ME_QUERY = gql`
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

export const LOGOUT_USER = gql`
  mutation Logout {
    logout
  }
`;
