import { useApolloClient } from "@apollo/client/react";
import { useRef, useState } from "react";
import type { Feedback } from "../entities/request";
import { requestPasswordReset } from "../service";

type RequestState =
  | { status: "ready"; feedback: null }
  | { status: "sending"; feedback: Feedback | null }
  | { status: "settled"; feedback: Feedback };

export function useRequestForm() {
  const client = useApolloClient();
  const activeRequest = useRef(false);
  const [email, setEmail] = useState("");
  const [state, setState] = useState<RequestState>({ status: "ready", feedback: null });

  async function submit() {
    if (activeRequest.current) return;
    activeRequest.current = true;
    setState((previous) => ({ status: "sending", feedback: previous.feedback }));
    try {
      const feedback = await requestPasswordReset(client, email);
      setState({ status: "settled", feedback });
    } finally {
      activeRequest.current = false;
    }
  }

  return { email, setEmail, state, submit };
}
