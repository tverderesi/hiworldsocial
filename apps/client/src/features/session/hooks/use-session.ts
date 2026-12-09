import { useQuery } from "@apollo/client/react";
import { useEffect, useMemo, useReducer } from "react";
import { normalizeLanguage, setPreferredLanguage } from "../../../i18n";
import type { AuthUser } from "../entities/session";
import { ME_QUERY, readSession } from "../me-service";

const TOKEN_STORAGE_KEY = "authToken";

type State = { initialized: boolean; user: AuthUser | null };
type Action = { type: "LOGIN"; payload: AuthUser } | { type: "LOGOUT" };
const initialState: State = { initialized: false, user: null };

function sessionReducer(_: State, action: Action): State {
  return { initialized: true, user: action.type === "LOGIN" ? action.payload : null };
}

export function useSession() {
  const [state, dispatch] = useReducer(sessionReducer, initialState);
  const { data, loading } = useQuery(ME_QUERY, { fetchPolicy: "network-only", errorPolicy: "ignore" });
  const sessionUser = useMemo(() => readSession(data), [data]);

  useEffect(() => {
    if (sessionUser) {
      const language = normalizeLanguage(sessionUser.preferredLanguage);
      dispatch({ type: "LOGIN", payload: { ...sessionUser, preferredLanguage: language } });
      if (language) setPreferredLanguage(language);
      return;
    }
    if (!loading) {
      window.localStorage.removeItem(TOKEN_STORAGE_KEY);
      dispatch({ type: "LOGOUT" });
    }
  }, [sessionUser, loading]);

  return {
    authLoading: loading || !state.initialized,
    user: state.user,
    login(user: AuthUser) {
      if (user.token) window.localStorage.setItem(TOKEN_STORAGE_KEY, user.token);
      if (user.preferredLanguage) setPreferredLanguage(user.preferredLanguage);
      dispatch({ type: "LOGIN", payload: user });
    },
    logout() {
      window.localStorage.removeItem(TOKEN_STORAGE_KEY);
      dispatch({ type: "LOGOUT" });
    },
  };
}
