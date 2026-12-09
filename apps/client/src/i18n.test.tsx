import { MockedProvider } from "@apollo/client/testing/react";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { GraphQLError } from "graphql";
import moment from "moment";
import { afterEach, expect, it, vi } from "vitest";

import App from "./App";
import i18n, { getOsLanguage, getStoredLanguage, LANGUAGE_STORAGE_KEY } from "./i18n";
import en from "./locales/en.json";
import es from "./locales/es.json";
import pt from "./locales/pt.json";
import { formatLegacyError } from "./locales/legacy-error-copy";
import { LOGIN_USER } from "./features/session/login-service";
import { ME_QUERY } from "./features/session/me-service";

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

it("localizes a server validation failure on login without rendering raw English detail", async () => {
  await i18n.changeLanguage("es");
  window.history.replaceState({}, "", "/login");
  const user = userEvent.setup();
  render(
    <MockedProvider mocks={[
      { request: { query: ME_QUERY }, result: { data: { me: null } } },
      {
        request: { query: LOGIN_USER, variables: { username: "alice", password: "bad-fixture" } },
        result: { errors: [new GraphQLError("Wrong credentials.", {
          extensions: { errors: { general: "Wrong credentials." } },
        })] },
      },
    ]}>
      <App />
    </MockedProvider>,
  );
  await user.type(await screen.findByLabelText("Nombre de usuario"), "alice");
  await user.type(screen.getByLabelText("Contraseña"), "bad-fixture");
  await user.click(screen.getByRole("button", { name: "iniciar sesión" }));
  expect(await screen.findByText("Los datos de inicio de sesión no son correctos.")).toBeInTheDocument();
  expect(screen.queryByText("Wrong credentials.")).not.toBeInTheDocument();
});

it("uses safe Spanish copy for unknown details and preserves existing EN/PT presentation", async () => {
  await i18n.changeLanguage("es");
  expect(formatLegacyError("Unexpected database detail", "es", i18n.t)).toBe("Algo salió mal. Inténtalo de nuevo.");
  expect(formatLegacyError("This username is taken!", "es", i18n.t)).toBe("Este nombre de usuario ya está en uso.");
  expect(formatLegacyError("Wrong credentials.", "en", i18n.t)).toBe("Wrong credentials.");
  expect(formatLegacyError("Wrong credentials.", "pt", i18n.t)).toBe("Wrong credentials.");
});

it("keeps Spanish and Portuguese million-count plural categories translated", () => {
  const count = 1_000_000;
  expect(i18n.t("comments.count", { count, lng: "es" })).toBe("1000000 comentarios");
  expect(i18n.t("likes.others", { count, lng: "es" })).toBe("1000000 personas más");
  expect(i18n.t("comments.count", { count, lng: "pt" })).toBe("1000000 Comentários");
  expect(i18n.t("likes.others", { count, lng: "pt" })).toBe("1000000 outras pessoas");
});
