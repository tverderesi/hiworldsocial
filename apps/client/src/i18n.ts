import i18n from "i18next";
import moment from "moment";
import "moment/dist/locale/es";
import "moment/dist/locale/pt-br";
import { initReactI18next } from "react-i18next";

import en from "./locales/en.json";
import es from "./locales/es.json";
import pt from "./locales/pt.json";

export const LANGUAGE_STORAGE_KEY = "hiworld.preferredLanguage";
export const SUPPORTED_LANGUAGES = ["en", "pt", "es"] as const;
export type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number];

export function normalizeLanguage(language?: string | null): SupportedLanguage | null {
  const normalized = language?.toLowerCase().split("-")[0];
  return SUPPORTED_LANGUAGES.find((supported) => supported === normalized) ?? null;
}

export function getStoredLanguage(): SupportedLanguage | null {
  try {
    return normalizeLanguage(window.localStorage.getItem(LANGUAGE_STORAGE_KEY));
  } catch {
    return null;
  }
}

export function getOsLanguage(): SupportedLanguage {
  const languages = navigator.languages?.length ? navigator.languages : [navigator.language];
  return languages.map(normalizeLanguage).find(Boolean) ?? "en";
}

export function setPreferredLanguage(language: SupportedLanguage) {
  const normalized = normalizeLanguage(language);
  if (!normalized) return;
  try {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, normalized);
  } catch {
    // Keep the in-session choice usable if storage is disabled.
  }
  void i18n.changeLanguage(normalized);
}

function syncLocale(language: string) {
  const normalized = normalizeLanguage(language) ?? "en";
  moment.locale(normalized === "pt" ? "pt-br" : normalized);
  document.documentElement.lang = normalized === "pt" ? "pt-BR" : normalized;
}

i18n.use(initReactI18next).init({
  fallbackLng: "en",
  interpolation: {
    escapeValue: false,
  },
  lng: getStoredLanguage() ?? getOsLanguage(),
  react: {
    useSuspense: false,
  },
  resources: {
    en: {
      translation: en,
    },
    es: {
      translation: es,
    },
    pt: {
      translation: pt,
    },
  },
});

syncLocale(i18n.language);
i18n.on("languageChanged", syncLocale);

export default i18n;
