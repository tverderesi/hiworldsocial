export interface AccountUser {
  id: string;
  username: string;
  email: string;
  createdAt: string;
  profilePicture: string;
  preferredLanguage?: string | null;
  token?: string | null;
}

export type PublicProfile = Omit<AccountUser, "email" | "token"> & {
  email: string | null;
};

export function projectProfile(account: AccountUser, viewerId: string | null): PublicProfile {
  const self = viewerId !== null && account.id === viewerId;
  return {
    id: account.id,
    username: account.username,
    createdAt: account.createdAt,
    profilePicture: account.profilePicture,
    email: self ? account.email : null,
    preferredLanguage: self ? account.preferredLanguage : null,
  };
}
