import { createContext, useContext, type PropsWithChildren } from "react";
import { useFeedRead } from "./hooks/use-feed";
import { usePostRead } from "./hooks/use-post";

const FeedContext = createContext<ReturnType<typeof useFeedRead> | null>(null);
const PostContext = createContext<ReturnType<typeof usePostRead> | null>(null);

export function FeedProvider({ children }: PropsWithChildren) {
  const state = useFeedRead();
  return <FeedContext.Provider value={state}>{children}</FeedContext.Provider>;
}

export function PostProvider({ children, postId }: PropsWithChildren<{ postId?: string }>) {
  const state = usePostRead(postId);
  return <PostContext.Provider value={state}>{children}</PostContext.Provider>;
}

export function useFeed() {
  const state = useContext(FeedContext);
  if (!state) throw new Error("Missing FeedProvider.");
  return state;
}

export function usePost() {
  const state = useContext(PostContext);
  if (!state) throw new Error("Missing PostProvider.");
  return state;
}
