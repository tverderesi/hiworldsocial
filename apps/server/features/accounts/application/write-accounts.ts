import type { AccountUser } from "../domain/account";
import { badAccountInput, requireLanguage, type SupportedLanguage } from "../domain/failure";
import {
  validateEmail, validateLoginInput, validatePassword, validateRegisterInput, validateUsername,
} from "../../../utils/validators";

export interface LoginArgs {
  username: string;
  password: string;
}

export interface RegisterInput {
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
  profilePicture: string;
}

export interface UpdateProfileInput {
  oldUsername: string;
  newUsername?: string;
  email?: string;
  oldPassword: string;
  newPassword?: string;
  confirmPassword?: string;
  profilePicture?: string;
  preferredLanguage?: string | null;
}


type NewAccount = Omit<AccountUser, "id"> & { password: string };
interface AccountDraft extends AccountUser {
  password: string;
  save(): Promise<AccountUser>;
}

export interface AccountWrites {
  findByUsername(username: string): Promise<{ account: AccountUser; password: string } | null>;
  findByEmail(email: string): Promise<{ id: string } | null>;
  editableById(id: string): Promise<AccountDraft | null>;
  create(fields: NewAccount): Promise<AccountUser>;
}

type AccountPorts = AccountWrites & {
  compare(password: string, hash: string): Promise<boolean>;
  hash(password: string): Promise<string>;
  sign(account: AccountUser): string;
  now(): string;
};

export function makeAccountWrites(io: AccountPorts) {
  return {
    async login({ username, password }: LoginArgs) {
      const { errors, valid } = validateLoginInput(username, password);
      const user = await io.findByUsername(username);

      if (!valid) {
        throw badAccountInput("Wrong credentials.", { errors });
      }

      if (!user) {
        errors.general = "User not found!";
        throw badAccountInput("User not found.", { errors });
      }

      const match = await io.compare(password, user.password);

      if (!match) {
        errors.general = "Wrong credentials.";
        throw badAccountInput("Wrong credentials.", { errors });
      }

      const token = io.sign(user.account);

      return { ...user.account, token };
    },

    async register({ username, email, password, confirmPassword, profilePicture }: RegisterInput) {
      const { valid, errors } = validateRegisterInput(
        username,
        email,
        password,
        confirmPassword
      );

      if (!valid) {
        throw badAccountInput("Errors", { errors });
      }

      const user = await io.findByUsername(username);

      if (user) {
        throw badAccountInput("Username is taken.", {
          errors: {
            username: "This username is taken!",
          },
        });
      }

      const uniqueEmail = await io.findByEmail(email);

      if (uniqueEmail) {
        throw badAccountInput("Email is already registered.", {
          errors: {
            email: "This email is already registered.",
          },
        });
      }

      const hashedPassword = await io.hash(password);
      const res = await io.create({
        email,
        username,
        password: hashedPassword,
        createdAt: io.now(),
        profilePicture,
      });

      const token = io.sign(res);

      return { ...res, token };
    },

    async updateUser(id: string, {
      newUsername, email, oldPassword, newPassword, confirmPassword, profilePicture, preferredLanguage,
    }: UpdateProfileInput) {
      const user = await io.editableById(id);

      if (!user) {
        throw badAccountInput("User not found.", {
          errors: {
            username: "User not found.",
          },
        });
      }

      const match = await io.compare(oldPassword, user.password);

      if (!match) {
        throw badAccountInput("Wrong credentials.", {
          errors: {
            password: "Wrong credentials.",
          },
        });
      }

      if (newUsername && newUsername !== user.username) {
        const { valid: usernameValid, errors: usernameErrors } =
          validateUsername(newUsername);

        if (!usernameValid) {
          throw badAccountInput("Errors", { errors: usernameErrors });
        }

        const existingUser = await io.findByUsername(newUsername);

        if (existingUser && existingUser.account.id !== user.id) {
          throw badAccountInput("Username is taken.", {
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
          throw badAccountInput("Errors", { errors: emailErrors });
        }

        const existingEmail = await io.findByEmail(email);

        if (existingEmail && existingEmail.id !== user.id) {
          throw badAccountInput("Email is already registered.", {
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
          throw badAccountInput("Errors", { errors: passwordErrors });
        }

        if (newPassword !== confirmPassword) {
          throw badAccountInput("Passwords do not match.", {
            errors: {
              confirmPassword: "Passwords do not match.",
            },
          });
        }

        const { valid: newPasswordValid, errors: newPasswordErrors } =
          validatePassword(newPassword);

        if (!newPasswordValid) {
          throw badAccountInput("Errors", { errors: newPasswordErrors });
        }

        user.password = await io.hash(newPassword);
      }

      if (profilePicture && profilePicture !== user.profilePicture) {
        user.profilePicture = profilePicture;
      }

      if (preferredLanguage !== undefined && preferredLanguage !== null) {
        user.preferredLanguage = requireLanguage(preferredLanguage);
      }

      const res = await user.save();
      const token = io.sign(res);

      return { ...res, token };
    },

    async updatePreferredLanguage(id: string, preferredLanguage: SupportedLanguage) {
      const user = await io.editableById(id);

      if (!user) {
        throw badAccountInput("User not found.", {
          errors: {
            username: "User not found.",
          },
        });
      }

      user.preferredLanguage = preferredLanguage;
      const res = await user.save();

      return res;
    },
  };
}
