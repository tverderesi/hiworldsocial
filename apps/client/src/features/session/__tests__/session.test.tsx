import { MockedProvider } from "@apollo/client/testing/react";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { useContext } from "react";
import { afterEach, describe, expect, it } from "vitest";
import i18n from "../../../i18n";
import { AuthContext, AuthProvider } from "../store";
import { ME_QUERY } from "../me-service";

const actor = {
  __typename: "User", id: "fixture", username: "reader", email: "reader@example.test",
  createdAt: "2026-01-01", profilePicture: "ade", preferredLanguage: "es",
};

function SessionProbe() {
  const { authLoading, user } = useContext(AuthContext);
  return <p>{authLoading ? "Checking" : user?.username ?? "Guest"}</p>;
}

function open(data: unknown) {
  render(
    <MockedProvider mocks={[{ request: { query: ME_QUERY }, result: { data }, delay: 70 }]}>
      <AuthProvider><SessionProbe /></AuthProvider>
    </MockedProvider>,
  );
}

afterEach(async () => {
  cleanup();
  localStorage.clear();
  await i18n.changeLanguage("en");
});

describe("session bootstrap", () => {
  it("waits for verified account data and uses its supported language", async () => {
    open({ me: actor });
    expect(screen.getByText("Checking")).toBeInTheDocument();
    expect(await screen.findByText("reader")).toBeInTheDocument();
    await waitFor(() => expect(i18n.language).toBe("es"));
  });

  it.each([null, { ...actor, id: "" }])("returns to guest without a valid session", async (me) => {
    localStorage.setItem("authToken", "fixture-token-not-real");
    open({ me });
    expect(screen.getByText("Checking")).toBeInTheDocument();
    expect(await screen.findByText("Guest")).toBeInTheDocument();
    expect(localStorage.getItem("authToken")).toBeNull();
  });

  it("does not replace the current language with an unsupported value", async () => {
    await i18n.changeLanguage("pt");
    open({ me: { ...actor, preferredLanguage: "xx" } });
    expect(await screen.findByText("reader")).toBeInTheDocument();
    expect(i18n.language).toBe("pt");
  });
});
