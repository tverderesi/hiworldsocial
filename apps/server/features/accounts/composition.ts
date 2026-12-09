import bcrypt from "bcryptjs";
import { generateToken } from "../../lib/auth";
import { makeAccountWrites } from "./application/write-accounts";
import { mongoAccountWrites } from "./infrastructure/mongo-account-writes";
import { makeAccountReads } from "./application/read-accounts";
import { mongoAccountReads } from "./infrastructure/mongo-account-reads";

export const accountReads = makeAccountReads(mongoAccountReads);

export const accountWrites = makeAccountWrites({
  ...mongoAccountWrites,
  compare: (password, hash) => bcrypt.compare(password, hash),
  hash: (password) => bcrypt.hash(password, 12),
  sign: generateToken,
  now: () => new Date().toISOString(),
});
