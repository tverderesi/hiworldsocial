import { toAccountUser } from "../../../lib/auth";
import User from "../../../models/User";
import type { AccountWrites } from "../application/write-accounts";

export const mongoAccountWrites: AccountWrites = {
  async findByUsername(username) {
    const user = await User.findOne({ username });
    return user ? { account: toAccountUser(user), password: user.password } : null;
  },
  async findByEmail(email) {
    const user = await User.findOne({ email });
    return user ? { id: user.id } : null;
  },
  async create(fields) {
    return toAccountUser(await new User(fields).save());
  },
  async editableById(id) {
    const user = await User.findById(id);
    if (!user) return null;
    const draft = {
      ...toAccountUser(user),
      preferredLanguage: user.preferredLanguage,
      password: user.password,
      async save() {
        if (draft.username !== user.username) user.username = draft.username;
        if (draft.email !== user.email) user.email = draft.email;
        if (draft.password !== user.password) user.password = draft.password;
        if (draft.profilePicture !== user.profilePicture) user.profilePicture = draft.profilePicture;
        if (draft.preferredLanguage !== user.preferredLanguage) user.preferredLanguage = draft.preferredLanguage;
        return toAccountUser(await user.save());
      },
    };
    return draft;
  },
};
