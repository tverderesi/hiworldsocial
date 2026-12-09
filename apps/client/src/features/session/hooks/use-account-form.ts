import { useApolloClient } from "@apollo/client/react";
import type { ApolloClient } from "@apollo/client";
import { useContext, useRef, useState, type FormEvent } from "react";
import { normalizeLanguage } from "../../../i18n";
import { getGraphQLErrors } from "../../../util/errors";
import { fieldErrors } from "../entities/credentials";
import type { SessionUser } from "../entities/session";
import { AuthContext } from "../store";

export function useAccountForm<Values extends Record<string, string>>(
  initial: Values,
  send: (client: ApolloClient, values: Values) => Promise<SessionUser>,
  onSuccess?: () => void,
) {
  const client = useApolloClient();
  const { login } = useContext(AuthContext);
  const [values, setValues] = useState(initial);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [requestFailed, setRequestFailed] = useState(false);
  const active = useRef(false);

  function onChange({ target: { name, value } }: { target: { name: string; value: string } }) {
    if (!Object.hasOwn(initial, name)) return;
    setValues((current) => ({ ...current, [name]: value }));
  }

  async function submit() {
    if (active.current) return;
    active.current = true;
    setLoading(true);
    setErrors({});
    setRequestFailed(false);
    try {
      const user = await send(client, values);
      login({ ...user, preferredLanguage: normalizeLanguage(user.preferredLanguage) });
      onSuccess?.();
    } catch (error: unknown) {
      const parsed = fieldErrors.safeParse(getGraphQLErrors(error));
      setErrors(parsed.success ? parsed.data : {});
      setRequestFailed(!parsed.success || Object.keys(parsed.data).length === 0);
    } finally {
      active.current = false;
      setLoading(false);
    }
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    void submit();
  }

  return { values, errors, requestFailed, loading, onChange, onSubmit };
}
