import { MockedProvider } from "@apollo/client/testing/react";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import moment from "moment";
import { afterEach, expect, it, vi } from "vitest";

import App from "./App";
import i18n, { getOsLanguage, getStoredLanguage, LANGUAGE_STORAGE_KEY } from "./i18n";
import en from "./locales/en.json";
import es from "./locales/es.json";
import pt from "./locales/pt.json";
import { ME_QUERY } from "./util/GraphQL";

type Catalog = { [key: string]: string | Catalog };

function catalogSignature(catalog: Catalog, prefix = ""): [string, string[]][] {
  const names = Object.keys(catalog);
  expect(names).toEqual([...names].sort());
  return names.flatMap((name): [string, string[]][] => {
    const value = catalog[name];
    const path = prefix ? `${prefix}.${name}` : name;
    if (typeof value !== "string") return catalogSignature(value, path);
    expect(value.trim()).not.toBe("");
    return [[path, [...value.matchAll(/{{\s*(\w+)\s*}}/g)].map((match) => match[1]).sort()]];
  });
}

afterEach(async () => {
  cleanup();
  localStorage.removeItem(LANGUAGE_STORAGE_KEY);
  await i18n.changeLanguage("en");
  vi.restoreAllMocks();
});

it("keeps the three language catalogs ordered, with matching keys and placeholders", () => {
  expect(catalogSignature(es)).toEqual(catalogSignature(en));
  expect(catalogSignature(pt)).toEqual(catalogSignature(en));
});

it("recognizes regional Spanish without changing the stored English or Portuguese codes", () => {
  vi.spyOn(navigator, "languages", "get").mockReturnValue(["fr-FR", "es-MX", "en-US"]);
  expect(getOsLanguage()).toBe("es");
  for (const [stored, expected] of [["es-AR", "es"], ["pt-BR", "pt"], ["en", "en"], ["not-a-locale", null]]) {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, stored!);
    expect(getStoredLanguage()).toBe(expected);
  }
});

it("lets a guest pick Spanish on the login route and remembers it for the next visit", async () => {
  window.history.replaceState({}, "", "/login");
  const user = userEvent.setup();
  const visit = () => render(
    <MockedProvider mocks={[{ request: { query: ME_QUERY }, result: { data: { me: null } } }]}>
      <App />
    </MockedProvider>,
  );
  const before = visit();

  await user.click(await screen.findByRole("combobox", { name: "Language" }));
  await user.click(await screen.findByRole("option", { name: "Spanish" }));
  expect(await screen.findByRole("heading", { name: "iniciar sesión" })).toBeInTheDocument();
  expect(screen.getByLabelText("Nombre de usuario")).toBeInTheDocument();
  expect(screen.getByRole("combobox", { name: "Idioma" })).toHaveTextContent("Español");
  expect(getStoredLanguage()).toBe("es");
  expect(document.documentElement.lang).toBe("es");
  expect(moment.locale()).toBe("es");
  expect(i18n.t("comments.count", { count: 1 })).toBe("1 comentario");
  expect(i18n.t("comments.count", { count: 3 })).toBe("3 comentarios");

  before.unmount();
  await i18n.changeLanguage("en");
  await i18n.changeLanguage(getStoredLanguage() ?? getOsLanguage());
  visit();
  expect(await screen.findByRole("combobox", { name: "Idioma" })).toHaveTextContent("Español");
});
