import { isObjectIdOrHexString } from "mongoose";
import { toAccountUser } from "../../../lib/auth";
import User from "../../../models/User";
import type { AccountReader } from "../application/read-accounts";

const PROFILE_FIELDS = "username email createdAt profilePicture preferredLanguage";

export const mongoAccountReads: AccountReader = {
  async publicByUsername(username) {
    const user = await User.findOne({ username }, PROFILE_FIELDS);
    return user ? toAccountUser(user) : null;
  },
  async publicById(id) {
    if (!isObjectIdOrHexString(id)) return null;
    const user = await User.findById(id, PROFILE_FIELDS);
    return user ? toAccountUser(user) : null;
  },
  async allPublic() {
    const users = await User.find({}, PROFILE_FIELDS);
    return users.map(toAccountUser);
  },
  async ownById(id) {
    const user = await User.findById(id);
    return user ? toAccountUser(user) : null;
  },
};
