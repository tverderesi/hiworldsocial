import { createContext, useContext, type PropsWithChildren } from "react";
import { useDelete } from "./hooks/use-delete";

const DeleteContext = createContext<ReturnType<typeof useDelete> | null>(null);

export function DeleteProvider({ children, postId, commentId, onDeleted }: PropsWithChildren<{
  postId: string;
  commentId?: string;
  onDeleted?: () => void;
}>) {
  const state = useDelete(postId, commentId, onDeleted);
  return <DeleteContext.Provider value={state}>{children}</DeleteContext.Provider>;
}

export function usePostDeletion() {
  const state = useContext(DeleteContext);
  if (!state) throw new Error("Missing DeleteProvider.");
  return state;
}
