"use client";

import { createContext, useCallback, useContext, useMemo, useReducer, type Dispatch, type ReactNode } from "react";
import { initialState, reducer, type DemoReducerAction, type DemoState } from "./state";

type Store = {
  state: DemoState;
  dispatch: Dispatch<DemoReducerAction>;
  /** Scroll to the demo (used by the hero map's farm card). */
  showFarmInDemo: (farmId: string) => void;
};

const DemoStoreContext = createContext<Store | null>(null);

/** One demo state for the whole page: the dashboard writes it, the hero and the stats read it. */
export function DemoStoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  const showFarmInDemo = useCallback(() => {
    dispatch({ type: "stop" });
    const el = document.getElementById("demo");
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    // move focus to the dashboard for keyboard users, without a second scroll
    window.setTimeout(() => document.getElementById("demo-tab-today")?.focus({ preventScroll: true }), reduce ? 0 : 700);
  }, []);

  const value = useMemo(() => ({ state, dispatch, showFarmInDemo }), [state, showFarmInDemo]);
  return <DemoStoreContext.Provider value={value}>{children}</DemoStoreContext.Provider>;
}

export function useDemoStore(): Store {
  const s = useContext(DemoStoreContext);
  if (!s) throw new Error("useDemoStore must be used inside <DemoStoreProvider>");
  return s;
}
