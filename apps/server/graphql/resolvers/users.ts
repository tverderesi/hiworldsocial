import "dotenv/config";
import { accountReads, accountWrites } from "../../features/accounts/composition";
import type { LoginArgs, RegisterInput, UpdateProfileInput } from "../../features/accounts/application/write-accounts";
import { AccountInputFailure, requireLanguage } from "../../features/accounts/domain/failure";
import { createUserInputError } from "../../lib/graphqlErrors";
import type { GraphQLContext } from "../../types";
import checkAuth from "../../utils/checkAuth";

async function resolveAccount<T>(operation: () => Promise<T>): Promise<T> {
  try {
    return await operation();
  } catch (error) {
    if (error instanceof AccountInputFailure) {
      throw createUserInputError(error.message, { errors: error.fields });
    }
    throw error;
  }
}

function getViewerId(context: GraphQLContext): string | null {
  try {
    return checkAuth(context).id;
  } catch {
    return null;
  }
}

interface UserArgs {
  username: string;
}

const usersResolvers = {
  Mutation: {
    login(_: unknown, input: LoginArgs) {
      return resolveAccount(() => accountWrites.login(input));
    },

    logout() {
      return true;
    },

    register(_: unknown, { registerInput }: { registerInput: RegisterInput }) {
      return resolveAccount(() => accountWrites.register(registerInput));
    },

    updateUser(_: unknown, { updateProfileInput }: { updateProfileInput: UpdateProfileInput }, context: GraphQLContext) {
      return resolveAccount(() => accountWrites.updateUser(checkAuth(context).id, updateProfileInput));
    },

    updatePreferredLanguage(_: unknown, { preferredLanguage }: { preferredLanguage: string }, context: GraphQLContext) {
      return resolveAccount(() => {
        const supported = requireLanguage(preferredLanguage);
        return accountWrites.updatePreferredLanguage(checkAuth(context).id, supported);
      });
    },
  },

  Query: {
    getUser(_: unknown, { username }: UserArgs, context: GraphQLContext) {
      return accountReads.byUsername(username, getViewerId(context));
    },

    getUserById(_: unknown, { id }: { id: string }, context: GraphQLContext) {
      return accountReads.byId(id, getViewerId(context));
    },

    getUsers(_: unknown, __: unknown, context: GraphQLContext) {
      return accountReads.all(getViewerId(context));
    },

    me(_: unknown, __: unknown, context: GraphQLContext) {
      return accountReads.current(getViewerId(context));
    },
  },
};

export default usersResolvers;
