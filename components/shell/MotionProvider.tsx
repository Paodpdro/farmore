"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { MotionConfig } from "framer-motion";

const STORAGE_KEY = "farmore:pause-motion";
const CHANGE_EVENT = "farmore:pause-motion-change";
const MQ = "(prefers-reduced-motion: reduce)";

export type MotionControls = {
  /** true if the user paused OR the system asks for reduced motion */
  paused: boolean;
  /** system prefers-reduced-motion */
  reduced: boolean;
  /** the user's own toggle */
  userPaused: boolean;
  setUserPaused: (v: boolean) => void;
  toggle: () => void;
};

const MotionContext = createContext<MotionControls | null>(null);

function subscribeReduced(cb: () => void) {
  const mq = window.matchMedia(MQ);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}
const getReduced = () => window.matchMedia(MQ).matches;
const getReducedServer = () => false;

function subscribeUser(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(CHANGE_EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(CHANGE_EVENT, cb);
  };
}
function getUser() {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}
const getUserServer = () => false;

/** Kills CSS animations globally while `data-motion="paused"` is set on <html>. */
function MotionStyles() {
  return (
    <style>{`html[data-motion="paused"] *, html[data-motion="paused"] *::before, html[data-motion="paused"] *::after { animation-play-state: paused !important; }`}</style>
  );
}

export function MotionProvider({ children }: { children: ReactNode }) {
  // useSyncExternalStore returns the server snapshot during hydration, then
  // the real value — so no hydration mismatch and no setState-in-effect.
  const reduced = useSyncExternalStore(subscribeReduced, getReduced, getReducedServer);
  const userPaused = useSyncExternalStore(subscribeUser, getUser, getUserServer);
  const paused = userPaused || reduced;

  const setUserPaused = useCallback((v: boolean) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, v ? "1" : "0");
    } catch {
      /* storage unavailable — ignore */
    }
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }, []);

  const toggle = useCallback(() => setUserPaused(!getUser()), [setUserPaused]);

  useEffect(() => {
    const root = document.documentElement;
    if (paused) root.setAttribute("data-motion", "paused");
    else root.removeAttribute("data-motion");
  }, [paused]);

  const value = useMemo<MotionControls>(
    () => ({ paused, reduced, userPaused, setUserPaused, toggle }),
    [paused, reduced, userPaused, setUserPaused, toggle],
  );

  return (
    <MotionContext.Provider value={value}>
      <MotionConfig reducedMotion={paused ? "always" : "never"}>
        <MotionStyles />
        {children}
      </MotionConfig>
    </MotionContext.Provider>
  );
}

const FALLBACK: MotionControls = {
  paused: false,
  reduced: false,
  userPaused: false,
  setUserPaused: () => {},
  toggle: () => {},
};

export function useMotionControls(): MotionControls {
  return useContext(MotionContext) ?? FALLBACK;
}

export function useMotionPaused(): boolean {
  return useMotionControls().paused;
}
