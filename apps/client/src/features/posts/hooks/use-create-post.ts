import { useApolloClient } from "@apollo/client/react";
import { useState } from "react";
import { createPost } from "../create-post-service";
import { useSubmit } from "./use-submit";

export function useCreatePost() {
  const client = useApolloClient();
  const [body, setBody] = useState("");
  const { error, run } = useSubmit();

  return {
    body, setBody, error,
    submit: () => run(async () => {
      await createPost(client, body);
      setBody((current) => current === body ? "" : current);
    }),
  };
}
