import { useApolloClient } from "@apollo/client/react";
import { useRef, useState, type FormEvent } from "react";
import type { AuthUser } from "../../../entities/authenticated-account";
import { normalizeLanguage, setPreferredLanguage } from "../../../i18n";
import { getGraphQLErrors } from "../../../util/errors";
import { fieldErrors, type EditProfileInput } from "../entities/edit-profile";
import { requestProfileUpdate } from "../edit-service";

export function useEditProfile(
  user: AuthUser,
  language: string,
  onUpdated: (user: AuthUser) => void,
) {
  const client = useApolloClient();
  const [values, setValues] = useState<EditProfileInput>({
    oldUsername: user.username,
    newUsername: "",
    email: user.email,
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
    profilePicture: user.profilePicture,
    preferredLanguage: normalizeLanguage(user.preferredLanguage) ?? normalizeLanguage(language) ?? "en",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [requestFailed, setRequestFailed] = useState(false);
  const [loading, setLoading] = useState(false);
  const active = useRef(false);

  function onChange({ target: { name, value } }: { target: { name: string; value: string } }) {
    setValues((current) => Object.hasOwn(current, name) ? { ...current, [name]: value } : current);
  }

  function onLanguageChange(value: string) {
    const preferredLanguage = normalizeLanguage(value);
    if (!preferredLanguage) return;
    setValues((current) => ({ ...current, preferredLanguage }));
    setPreferredLanguage(preferredLanguage);
  }

  async function submit() {
    if (active.current) return;
    active.current = true;
    setLoading(true);
    setErrors({});
    setRequestFailed(false);
    try {
      const updated = await requestProfileUpdate(client, values);
      if (updated.id !== user.id) throw new Error("Profile reply does not match the signed-in account.");
      onUpdated({ ...updated, preferredLanguage: normalizeLanguage(updated.preferredLanguage) });
    } catch (error: unknown) {
      const parsed = fieldErrors.safeParse(getGraphQLErrors(error));
      setErrors(parsed.success ? parsed.data : {});
      setRequestFailed(!parsed.success || Object.keys(parsed.data).length === 0);
    } finally {
      active.current = false;
      setLoading(false);
    }
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    void submit();
  }

  return { values, errors, requestFailed, loading, onChange, onLanguageChange, onSubmit };
}
