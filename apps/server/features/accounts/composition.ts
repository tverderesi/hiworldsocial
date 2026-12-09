import { makeAccountReads } from "./application/read-accounts";
import { mongoAccountReads } from "./infrastructure/mongo-account-reads";

export const accountReads = makeAccountReads(mongoAccountReads);
