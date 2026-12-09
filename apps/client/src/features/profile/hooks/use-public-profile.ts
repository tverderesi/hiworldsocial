import { skipToken, useQuery } from "@apollo/client/react";
import { useMemo } from "react";
import { selectProfile } from "../entities/public-profile";
import { GET_USER_BY_ID_QUERY, readById } from "../id-service";
import { GET_USER_QUERY, readByUsername } from "../username-service";

export function usePublicProfile(ownerId?: string | null, username?: string) {
  const target = selectProfile(ownerId, username);
  const byId = useQuery(GET_USER_BY_ID_QUERY, target?.kind === "id" ? {
    variables: { id: target.value },
  } : skipToken);
  const byName = useQuery(GET_USER_QUERY, target?.kind === "username" ? {
    variables: { username: target.value },
  } : skipToken);
  const kind = target?.kind;
  const result = kind === "id" ? byId : kind === "username" ? byName : undefined;
  const data = result?.data;
  const profile = useMemo(() => {
    if (kind === "id") return readById(data);
    if (kind === "username") return readByUsername(data);
    return null;
  }, [kind, data]);

  return { profile, loading: result?.loading ?? false, error: result?.error };
}
