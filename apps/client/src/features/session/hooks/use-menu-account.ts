import { useApolloClient } from "@apollo/client/react";
import { useContext, useEffect, useRef } from "react";
import { normalizeLanguage, setPreferredLanguage } from "../../../i18n";
import { requestLogout } from "../logout-service";
import { ME_QUERY } from "../me-service";
import { requestLanguageUpdate } from "../preference-service";
import { AuthContext } from "../store";

export function useMenuAccount() {
  const client = useApolloClient();
  const { user, login, logout } = useContext(AuthContext);
  const ending = useRef(false);
  const generation = useRef(0);
  const latest = useRef(0);
  const actorId = useRef(user?.id);
  useEffect(() => { actorId.current = user?.id; }, [user?.id]);
  const queue = useRef<Promise<void>>(Promise.resolve());

  function chooseLanguage(input: string) {
    const language = normalizeLanguage(input);
    if (!language) return;
    setPreferredLanguage(language);
    if (!user || ending.current) return;

    const id = user.id;
    const session = generation.current;
    const revision = ++latest.current;
    // Persist choices serially so a slow earlier write cannot win on the server.
    queue.current = queue.current.then(async () => {
      if (actorId.current !== id || session !== generation.current || revision !== latest.current) return;
      try {
        const saved = await requestLanguageUpdate(client, language);
        if (actorId.current === id && saved.id === id && session === generation.current && revision === latest.current) {
          login({ ...saved, preferredLanguage: normalizeLanguage(saved.preferredLanguage) });
        }
      } catch {
        // Keep the immediately selected local language if the account save fails.
      }
    });
  }

  async function signOut() {
    if (ending.current) return;
    ending.current = true;
    generation.current++;
    try {
      await requestLogout(client);
      logout();
      await client.clearStore();
      client.writeQuery({ query: ME_QUERY, data: { me: null } });
    } catch {
      logout();
    } finally {
      ending.current = false;
    }
  }

  return { user, chooseLanguage, signOut };
}
