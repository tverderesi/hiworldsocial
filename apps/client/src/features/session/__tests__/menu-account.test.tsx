import { MockedProvider } from "@apollo/client/testing/react";
import { act, renderHook, waitFor } from "@testing-library/react";
import type { PropsWithChildren } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import i18n from "../../../i18n";
import type { AuthUser } from "../../../entities/authenticated-account";
import { useMenuAccount } from "../hooks/use-menu-account";
import { AuthContext } from "../store";

const { update, end } = vi.hoisted(() => ({ update: vi.fn(), end: vi.fn() }));
vi.mock("../preference-service", () => ({ requestLanguageUpdate: update }));
vi.mock("../logout-service", () => ({ requestLogout: end }));

const actor: AuthUser = {
  id: "account-1", username: "reader", email: "reader@example.test",
  createdAt: "2026-01-01", profilePicture: "ade", preferredLanguage: "en",
};

function open() {
  const login = vi.fn();
  const logout = vi.fn();
  const wrapper = ({ children }: PropsWithChildren) => (
    <MockedProvider>
      <AuthContext.Provider value={{ authLoading: false, user: actor, login, logout }}>
        {children}
      </AuthContext.Provider>
    </MockedProvider>
  );
  return { ...renderHook(useMenuAccount, { wrapper }), login, logout };
}

function deferLanguage() {
  let settle: (value: AuthUser) => void = () => { throw new Error("Missing resolver."); };
  update.mockImplementationOnce(() => new Promise<AuthUser>((resolve) => { settle = resolve; }));
  return (value: AuthUser) => settle(value);
}

beforeEach(() => {
  update.mockReset();
  end.mockReset().mockResolvedValue(undefined);
});

afterEach(async () => {
  localStorage.clear();
  await i18n.changeLanguage("en");
});

describe("session menu actions", () => {
  it("saves the newest rapidly selected language after the earlier write", async () => {
    const { result, login } = open();
    const finishOlder = deferLanguage();
    update.mockResolvedValueOnce({ ...actor, preferredLanguage: "pt" });

    act(() => { result.current.chooseLanguage("es"); });
    await waitFor(() => expect(update).toHaveBeenCalledTimes(1));
    act(() => { result.current.chooseLanguage("pt"); });
    expect(update).toHaveBeenCalledTimes(1);
    await act(async () => { finishOlder({ ...actor, preferredLanguage: "es" }); });

    await waitFor(() => expect(update.mock.calls.map((call) => call[1])).toEqual(["es", "pt"]));
    expect(login).toHaveBeenCalledExactlyOnceWith({ ...actor, preferredLanguage: "pt" });
    expect(i18n.language).toBe("pt");
  });

  it("does not reestablish a session from a language request that completes after logout", async () => {
    const { result, login, logout } = open();
    const finish = deferLanguage();
    act(() => { result.current.chooseLanguage("es"); });
    await waitFor(() => expect(update).toHaveBeenCalledTimes(1));
    await act(async () => { await result.current.signOut(); });
    await act(async () => { finish({ ...actor, preferredLanguage: "es" }); });

    expect(end).toHaveBeenCalledOnce();
    expect(logout).toHaveBeenCalledOnce();
    expect(login).not.toHaveBeenCalled();
  });
});
