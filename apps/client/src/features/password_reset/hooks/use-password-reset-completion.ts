import { useApolloClient } from "@apollo/client/react";
import { useRef, useState } from "react";
import { completePasswordReset } from "../complete-service";
import type { CompletionFeedback } from "../entities/completion";

type CompletionState =
  | { status: "ready"; feedback: null }
  | { status: "sending"; feedback: CompletionFeedback | null }
  | { status: "settled"; feedback: CompletionFeedback };

export function useCompletionForm(token: string) {
  const client = useApolloClient();
  const inFlight = useRef(false);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [state, setState] = useState<CompletionState>({ status: "ready", feedback: null });

  async function submit() {
    if (inFlight.current) return;
    if (!token) {
      setState({ status: "settled", feedback: { kind: "missingToken" } });
      return;
    }
    inFlight.current = true;
    setState((previous) => ({ status: "sending", feedback: previous.feedback }));
    try {
      const feedback = await completePasswordReset(client, { token, password, confirmPassword });
      setState({ status: "settled", feedback });
    } finally {
      inFlight.current = false;
    }
  }

  return { password, setPassword, confirmPassword, setConfirmPassword, state, submit };
}
