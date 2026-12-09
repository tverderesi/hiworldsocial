import { projectProfile, type AccountUser } from "../domain/account";

export interface AccountReader {
  publicByUsername(username: string): Promise<AccountUser | null>;
  publicById(id: string): Promise<AccountUser | null>;
  allPublic(): Promise<AccountUser[]>;
  ownById(id: string): Promise<AccountUser | null>;
}

export function makeAccountReads(accounts: AccountReader) {
  return {
    async byUsername(username: string, viewerId: string | null) {
      const user = await accounts.publicByUsername(username);
      return user ? projectProfile(user, viewerId) : null;
    },
    async byId(id: string, viewerId: string | null) {
      const user = await accounts.publicById(id);
      return user ? projectProfile(user, viewerId) : null;
    },
    async all(viewerId: string | null) {
      return (await accounts.allPublic()).map((account) => projectProfile(account, viewerId));
    },
    current(viewerId: string | null) {
      return viewerId ? accounts.ownById(viewerId) : Promise.resolve(null);
    },
  };
}
