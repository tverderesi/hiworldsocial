import { createContext, useContext, type PropsWithChildren } from "react";
import { useLike, type LikeInput } from "./hooks/use-like";

const LikeContext = createContext<ReturnType<typeof useLike> | null>(null);

export function LikeProvider({ children, post, username }: PropsWithChildren<{ post: LikeInput; username?: string }>) {
  const state = useLike(post, username);
  return <LikeContext.Provider value={state}>{children}</LikeContext.Provider>;
}

export function usePostLike() {
  const state = useContext(LikeContext);
  if (!state) throw new Error("Missing LikeProvider.");
  return state;
}
