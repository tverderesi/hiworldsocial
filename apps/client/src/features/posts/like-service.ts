import type { ApolloClient, TypedDocumentNode } from "@apollo/client";
import gql from "graphql-tag";

export const LIKE_POST: TypedDocumentNode<unknown, { PostId: string }> = gql`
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

import { likeResult } from "./entities/write";

const POST_LIKES = gql`
  fragment PostLikes on Post {
    likes { id createdAt profilePicture username }
    likeCount
  }
`;

export async function toggleLike(client: Pick<ApolloClient, "mutate" | "cache">, postId: string) {
  const { data } = await client.mutate({
    mutation: LIKE_POST, variables: { PostId: postId }, fetchPolicy: "no-cache",
  });
  const { likePost } = likeResult.parse(data);
  if (likePost.id !== postId) throw new Error("Like response returned a different post.");
  client.cache.writeFragment({
    fragment: POST_LIKES,
    id: client.cache.identify({ __typename: "Post", id: postId }),
    data: {
      __typename: "Post",
      likeCount: likePost.likeCount,
      likes: likePost.likes.map((like) => like && { ...like, __typename: "Like" }),
    },
  });
}
