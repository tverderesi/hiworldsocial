import { skipToken, useQuery } from "@apollo/client/react";
import { useMemo } from "react";
import { GET_POST, readPost } from "../detail-service";

export function usePostRead(postId?: string) {
  const { data, loading } = useQuery(GET_POST, postId ? { variables: { postId } } : skipToken);
  const post = useMemo(() => postId ? readPost(data) : null, [data, postId]);
  return { loading, post };
}
