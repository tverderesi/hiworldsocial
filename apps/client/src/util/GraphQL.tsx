import gql from "graphql-tag";

export const FETCH_POSTS_QUERY = gql`
  {
    getPosts {
      id
      ownerId
      body
      createdAt
      username
      commentCount
      likeCount
      profilePicture
      comments {
        id
        ownerId
        createdAt
        username
        body
      }
      likes {
        id
        createdAt
        username
      }
    }
  }
`;

export const DELETE_POST = gql`
  mutation DeletePost($postId: ID!) {
    deletePost(postId: $postId)
  }
`;

export const CREATE_POST_MUTATION = gql`
  mutation CreatePost($body: String!) {
    createPost(body: $body) {
      id
      ownerId
      body
      createdAt
      username
      commentCount
      likeCount
      comments {
        id
        ownerId
        createdAt
        username
        body
        profilePicture
      }
      likes {
        id
        createdAt
        profilePicture
      }
      profilePicture
    }
  }
`;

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

export const REQUEST_PASSWORD_RESET = gql`
  mutation RequestPasswordReset($email: String!) {
    requestPasswordReset(email: $email) {
      success
      message
    }
  }
`;

export const RESET_PASSWORD = gql`
  mutation ResetPassword(
    $token: String!
    $password: String!
    $confirmPassword: String!
  ) {
    resetPassword(
      token: $token
      password: $password
      confirmPassword: $confirmPassword
    ) {
      success
      message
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

export const LIKE_POST = gql`
  mutation LikePost($PostId: ID!) {
    likePost(postId: $PostId) {
      id
      likes {
        id
        createdAt
        username
        profilePicture
      }
      likeCount
    }
  }
`;

export const GET_LIKE_COUNT = gql`
  query GetPost($PostId2: ID!) {
    getPost(postId: $PostId) {
      likeCount
    }
  }
`;

export const GET_POST = gql`
  query GetPost($postId: ID!) {
    getPost(postId: $postId) {
      id
      ownerId
      body
      createdAt
      username
      profilePicture
      comments {
        id
        ownerId
        username
        createdAt
        body
        profilePicture
      }
      likes {
        id
        createdAt
        username
        profilePicture
      }
      likeCount
      commentCount
    }
  }
`;

export const CREATE_COMMENT_MUTATION = gql`
  mutation CreateComment($postId: String!, $body: String!) {
    createComment(postId: $postId, body: $body) {
      id
      ownerId
      body
      createdAt
      username
      comments {
        id
        ownerId
        username
        createdAt
        body
        profilePicture
      }
      likes {
        id
        createdAt
        username
        profilePicture
      }
      likeCount
      commentCount
    }
  }
`;

export const DELETE_COMMENT_MUTATION = gql`
  mutation DeleteComment($postId: String!, $commentId: String!) {
    deleteComment(postId: $postId, commentId: $commentId) {
      id
      ownerId
      body
      createdAt
      username
      profilePicture
      comments {
        id
        ownerId
        username
        createdAt
        body
        profilePicture
      }
      likes {
        id
        createdAt
        username
        profilePicture
      }
      likeCount
      commentCount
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
