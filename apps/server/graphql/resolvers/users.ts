import bcrypt from "bcryptjs";
import "dotenv/config";
import { accountReads } from "../../features/accounts/composition";

import {
  generateToken,
  toAccountUser,
} from "../../lib/auth";
import { createUserInputError } from "../../lib/graphqlErrors";
import User from "../../models/User";
import type { GraphQLContext } from "../../types";
import {
  validateEmail,
  validateLoginInput,
  validatePassword,
  validateRegisterInput,
  validateUsername,
} from "../../utils/validators";
import checkAuth from "../../utils/checkAuth";

interface LoginArgs {
  username: string;
  password: string;
}

interface RegisterInput {
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
  profilePicture: string;
}

interface RegisterArgs {
  registerInput: RegisterInput;
}

interface UpdateProfileInput {
  oldUsername: string;
  newUsername?: string;
  email?: string;
  oldPassword: string;
  newPassword?: string;
  confirmPassword?: string;
  profilePicture?: string;
  preferredLanguage?: string | null;
}

interface UpdateProfileArgs {
  updateProfileInput: UpdateProfileInput;
}

interface UserArgs {
  username: string;
}

interface UpdatePreferredLanguageArgs {
  preferredLanguage: string;
}

const SUPPORTED_LANGUAGES = new Set(["en", "pt", "es"]);

function getViewerId(context: GraphQLContext): string | null {
  try {
    return checkAuth(context).id;
  } catch {
    return null;
  }
}

const usersResolvers = {
  Mutation: {
    async login(
      _: unknown,
      { username, password }: LoginArgs
    ) {
      const { errors, valid } = validateLoginInput(username, password);
      const user = await User.findOne({ username });

      if (!valid) {
        throw createUserInputError("Wrong credentials.", { errors });
      }

      if (!user) {
        errors.general = "User not found!";
        throw createUserInputError("User not found.", { errors });
      }

      const match = await bcrypt.compare(password, user.password);

      if (!match) {
        errors.general = "Wrong credentials.";
        throw createUserInputError("Wrong credentials.", { errors });
      }

      const token = generateToken(user);

      return { ...toAccountUser(user), token };
    },

    logout() {
      return true;
    },

    async register(
      _: unknown,
      {
        registerInput: {
          username,
          email,
          password,
          confirmPassword,
          profilePicture,
        },
      }: RegisterArgs
    ) {
      const { valid, errors } = validateRegisterInput(
        username,
        email,
        password,
        confirmPassword
      );

      if (!valid) {
        throw createUserInputError("Errors", { errors });
      }

      const user = await User.findOne({ username });

      if (user) {
        throw createUserInputError("Username is taken.", {
          errors: {
            username: "This username is taken!",
          },
        });
      }

      const uniqueEmail = await User.findOne({ email });

      if (uniqueEmail) {
        throw createUserInputError("Email is already registered.", {
          errors: {
            email: "This email is already registered.",
          },
        });
      }

      const hashedPassword = await bcrypt.hash(password, 12);
      const newUser = new User({
        email,
        username,
        password: hashedPassword,
        createdAt: new Date().toISOString(),
        profilePicture,
      });

      const res = await newUser.save();
      const token = generateToken(res);

      return { ...toAccountUser(res), token };
    },

    async updateUser(
      _: unknown,
      {
        updateProfileInput: {
          newUsername,
          email,
          oldPassword,
          newPassword,
          confirmPassword,
          profilePicture,
          preferredLanguage,
        },
      }: UpdateProfileArgs,
      context: GraphQLContext
    ) {
      const { id } = checkAuth(context);
      const user = await User.findById(id);

      if (!user) {
        throw createUserInputError("User not found.", {
          errors: {
            username: "User not found.",
          },
        });
      }

      const match = await bcrypt.compare(oldPassword, user.password);

      if (!match) {
        throw createUserInputError("Wrong credentials.", {
          errors: {
            password: "Wrong credentials.",
          },
        });
      }

      if (newUsername && newUsername !== user.username) {
        const { valid: usernameValid, errors: usernameErrors } =
          validateUsername(newUsername);

        if (!usernameValid) {
          throw createUserInputError("Errors", { errors: usernameErrors });
        }

        const existingUser = await User.findOne({ username: newUsername });

        if (existingUser && existingUser.id !== user.id) {
          throw createUserInputError("Username is taken.", {
            errors: {
              username: "Username is taken.",
            },
          });
        }

        user.username = newUsername;
      }

      if (email && email !== user.email) {
        const { valid: emailValid, errors: emailErrors } = validateEmail(email);

        if (!emailValid) {
          throw createUserInputError("Errors", { errors: emailErrors });
        }

        const existingEmail = await User.findOne({ email });

        if (existingEmail && existingEmail.id !== user.id) {
          throw createUserInputError("Email is already registered.", {
            errors: {
              email: "This email is already registered to another account.",
            },
          });
        }

        user.email = email;
      }

      if (oldPassword && newPassword) {
        const { valid: passwordValid, errors: passwordErrors } =
          validatePassword(oldPassword);

        if (!passwordValid) {
          throw createUserInputError("Errors", { errors: passwordErrors });
        }

        if (newPassword !== confirmPassword) {
          throw createUserInputError("Passwords do not match.", {
            errors: {
              confirmPassword: "Passwords do not match.",
            },
          });
        }

        const { valid: newPasswordValid, errors: newPasswordErrors } =
          validatePassword(newPassword);

        if (!newPasswordValid) {
          throw createUserInputError("Errors", { errors: newPasswordErrors });
        }

        user.password = await bcrypt.hash(newPassword, 12);
      }

      if (profilePicture && profilePicture !== user.profilePicture) {
        user.profilePicture = profilePicture;
      }

      if (preferredLanguage !== undefined && preferredLanguage !== null) {
        if (!SUPPORTED_LANGUAGES.has(preferredLanguage)) {
          throw createUserInputError("Unsupported language.", {
            errors: {
              preferredLanguage: "Unsupported language.",
            },
          });
        }

        user.preferredLanguage = preferredLanguage;
      }

      const res = await user.save();
      const token = generateToken(res);

      return { ...toAccountUser(res), token };
    },

    async updatePreferredLanguage(
      _: unknown,
      { preferredLanguage }: UpdatePreferredLanguageArgs,
      context: GraphQLContext
    ) {
      if (!SUPPORTED_LANGUAGES.has(preferredLanguage)) {
        throw createUserInputError("Unsupported language.", {
          errors: {
            preferredLanguage: "Unsupported language.",
          },
        });
      }

      const { id } = checkAuth(context);
      const user = await User.findById(id);

      if (!user) {
        throw createUserInputError("User not found.", {
          errors: {
            username: "User not found.",
          },
        });
      }

      user.preferredLanguage = preferredLanguage;
      const res = await user.save();

      return toAccountUser(res);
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
