import { useQuery } from "@apollo/client/react";
import { useMemo } from "react";
import { FETCH_POSTS_QUERY, readFeed } from "../feed-service";

export function useFeedRead() {
  const { data, loading } = useQuery(FETCH_POSTS_QUERY);
  const posts = useMemo(() => readFeed(data), [data]);
  return { loading, posts };
}
