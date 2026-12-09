import { useApolloClient } from "@apollo/client/react";
import { useState } from "react";
import { createComment } from "../create-comment-service";
import { useSubmit } from "./use-submit";

export function useCreateComment(postId?: string) {
  const client = useApolloClient();
  const [body, setBody] = useState("");
  const { error, run } = useSubmit();

  return {
    body, setBody, error,
    submit: () => postId ? run(async () => {
      await createComment(client, postId, body);
      setBody((current) => current === body ? "" : current);
    }) : Promise.resolve(),
  };
}
