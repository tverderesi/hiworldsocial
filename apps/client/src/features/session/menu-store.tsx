import { createContext, useContext, type PropsWithChildren } from "react";
import { useMenuAccount } from "./hooks/use-menu-account";

const MenuAccountContext = createContext<ReturnType<typeof useMenuAccount> | null>(null);

export function MenuAccountProvider({ children }: PropsWithChildren) {
  const value = useMenuAccount();
  return <MenuAccountContext.Provider value={value}>{children}</MenuAccountContext.Provider>;
}

export function useMenuSession() {
  const state = useContext(MenuAccountContext);
  if (!state) throw new Error("Missing MenuAccountProvider.");
  return state;
}
