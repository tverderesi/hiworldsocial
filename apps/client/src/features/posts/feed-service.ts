import gql from "graphql-tag";
import { feedResponse } from "./entities/read";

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

export function readFeed(data: unknown) {
  const parsed = feedResponse.safeParse(data);
  return parsed.success ? parsed.data : [];
}
