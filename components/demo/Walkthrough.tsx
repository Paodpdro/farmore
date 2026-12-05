"use client";

import { useCallback, useEffect, useRef, useState, type Dispatch, type RefObject } from "react";
import { motion } from "@/lib/tokens";
import { GRADING_TICKS, bestMatch, shortageFix, type Action, type DemoState } from "./state";
import { demoBatchById } from "@/lib/mock-data";

type TabId = "sensing" | "station" | "routes" | "log";

type Ctx = { state: DemoState; dispatch: Dispatch<Action>; setTab: (t: TabId) => void };

type Step = {
  caption: string;
  /** CSS selector inside the demo root for the element the cursor visits. */
  selector: string;
  /** The step starts once this is true and the target exists. */
  ready: (s: DemoState) => boolean;
  act?: (c: Ctx) => void;
  /** How long the ring rests on the target before the action fires. */
  dwell?: number;
};

const alertOpen = (s: DemoState, id: string) => s.alerts.some((a) => a.id === id && !a.done);
const arrived = (s: DemoState, id: string) => s.batches.some((b) => b.id === id && !b.routedTo);
const graded = (s: DemoState, id: string) => s.batches.some((b) => b.id === id && !b.routedTo && s.tick - b.arrivedTick >= GRADING_TICKS);
const routeBest = (id: string) => (c: Ctx) => {
  const dest = bestMatch(c.state, demoBatchById(id));
  if (dest) c.dispatch({ type: "route", batchId: id, destId: dest, by: "you" });
};

/** The scripted run: the cursor visits each target, then the real action fires. */
export const STEPS: Step[] = [
  { caption: "Each reading comes from a part of the field node", selector: '[data-testid="demo-scene-node-wrap"]', ready: (s) => s.readings.length >= 3, dwell: 1400 },
  { caption: "Field nodes report every 8 minutes and the forecast range narrows", selector: '[data-testid="demo-chart"]', ready: (s) => s.tick >= 12, dwell: 1400 },
  {
    caption: "Ethylene is rising in row 4: bring that harvest forward",
    selector: '[data-testid="demo-alert-ethylene"] button',
    ready: (s) => alertOpen(s, "al-ethylene"),
    act: (c) => c.dispatch({ type: "ackAlert", alertId: "al-ethylene" }),
  },
  {
    caption: "The forecast is 320 kg above contracts: offer it to buyers",
    selector: '[data-testid="demo-alert-surplus"] button',
    ready: (s) => alertOpen(s, "al-surplus"),
    act: (c) => c.dispatch({ type: "ackAlert", alertId: "al-surplus" }),
  },
  {
    caption: "A batch reaches the station: open it",
    selector: '[data-testid="demo-tab-station"]',
    ready: (s) => arrived(s, "A-2101"),
    act: (c) => c.setTab("station"),
  },
  {
    caption: "The station weighs, measures and grades the batch",
    selector: '[data-testid="demo-scene-station-wrap"]',
    ready: (s) => arrived(s, "A-2101"),
    dwell: 1600,
  },
  {
    caption: "Route 120 kg to Corniche Table, the best match",
    selector: '[data-testid="demo-route-A-2101"]:not([disabled])',
    ready: (s) => graded(s, "A-2101"),
    act: routeBest("A-2101"),
  },
  {
    caption: "Bayline Hotel is short: route the next batch to clear it",
    selector: '[data-testid="demo-shortage-fix"]:not([disabled])',
    ready: (s) => alertOpen(s, "al-shortage") && shortageFix(s) !== null,
    act: (c) => {
      const fix = shortageFix(c.state);
      if (fix) c.dispatch({ type: "route", batchId: fix.batchId, destId: fix.destId, by: "you" });
    },
  },
  {
    caption: "Processing grade goes to the sauce maker",
    selector: '[data-testid="demo-route-A-2105"]:not([disabled])',
    ready: (s) => graded(s, "A-2105"),
    act: routeBest("A-2105"),
  },
  {
    caption: "Buyer needs fill as routes are accepted; the other batches wait for you",
    selector: '[data-testid="demo-tab-routes"]',
    ready: (s) => s.tick >= 240,
    act: (c) => c.setTab("routes"),
  },
  {
    caption: "The day ends with a summary built from this run",
    selector: '[data-testid="demo-summary-text"]',
    ready: (s) => s.phase === "complete" && !s.reviewing,
    dwell: 1200,
  },
];

type Rect = { x: number; y: number; w: number; h: number };
const EASE = `cubic-bezier(${motion.ease.join(",")})`;
const MOVE_MS = 400;

export function useWalkthrough({
  state,
  dispatch,
  setTab,
  rootRef,
  instant,
}: {
  state: DemoState;
  dispatch: Dispatch<Action>;
  setTab: (t: TabId) => void;
  rootRef: RefObject<HTMLElement | null>;
  /** Reduced motion or the site's pause toggle: highlight targets without gliding. */
  instant: boolean;
}) {
  const [step, setStep] = useState<number | null>(null);
  const [cursor, setCursor] = useState<{ x: number; y: number } | null>(null);
  const [ring, setRing] = useState<Rect | null>(null);
  const [caption, setCaption] = useState("");
  const stateRef = useRef(state);
  useEffect(() => {
    stateRef.current = state;
  });

  const stop = useCallback(() => {
    setStep(null);
    setCursor(null);
    setRing(null);
    setCaption("Walkthrough stopped: you are in control");
  }, []);

  const start = useCallback(() => {
    const root = rootRef.current?.getBoundingClientRect();
    const run = document.getElementById("demo-run")?.getBoundingClientRect();
    if (root && run) setCursor({ x: run.left - root.left + run.width * 0.6, y: run.top - root.top + run.height * 0.7 });
    setRing(null);
    setCaption("Playing a short walkthrough: click anywhere to take over");
    setStep(0);
  }, [rootRef]);

  const clear = useCallback(() => {
    setStep(null);
    setCursor(null);
    setRing(null);
    setCaption("");
  }, []);

  useEffect(() => {
    if (step === null) return;
    if (step >= STEPS.length) {
      const id = setTimeout(() => {
        setStep(null);
        setCursor(null);
        setRing(null);
        setCaption("Walkthrough finished: run again or explore the tabs");
      }, 1800);
      return () => clearTimeout(id);
    }
    const s = STEPS[step];
    const timers: ReturnType<typeof setTimeout>[] = [];
    let started = false;
    const poll = setInterval(() => {
      if (started) return;
      const root = rootRef.current;
      if (!root || !s.ready(stateRef.current)) return;
      const el = root.querySelector<HTMLElement>(s.selector);
      if (!el) return;
      started = true;
      clearInterval(poll);
      el.scrollIntoView({ block: "nearest", inline: "nearest" });
      const rr = root.getBoundingClientRect();
      const r = el.getBoundingClientRect();
      setCaption(`${step + 1} of ${STEPS.length} · ${s.caption}`);
      setCursor({ x: r.left - rr.left + r.width * 0.6, y: r.top - rr.top + r.height * 0.7 });
      const move = instant ? 0 : MOVE_MS;
      timers.push(setTimeout(() => setRing({ x: r.left - rr.left - 3, y: r.top - rr.top - 3, w: r.width + 6, h: r.height + 6 }), move));
      timers.push(
        setTimeout(() => {
          s.act?.({ state: stateRef.current, dispatch, setTab });
          setRing(null);
          setStep(step + 1);
        }, move + (s.dwell ?? 800)),
      );
    }, 120);
    return () => {
      clearInterval(poll);
      timers.forEach(clearTimeout);
    };
  }, [step, instant, dispatch, setTab, rootRef]);

  return { walking: step !== null, caption, cursor, ring, start, stop, clear, instant };
}

/** Fake cursor (ink) and a 2px field-green ring. Moves with transform only; no glow, no fill. */
export function WalkthroughOverlay({ cursor, ring, instant }: { cursor: { x: number; y: number } | null; ring: Rect | null; instant: boolean }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-30 overflow-visible">
      {ring ? (
        <div
          className="absolute left-0 top-0 rounded-md"
          style={{
            width: ring.w,
            height: ring.h,
            transform: `translate(${ring.x}px, ${ring.y}px)`,
            border: "2px solid var(--brand-text)",
          }}
        />
      ) : null}
      {cursor ? (
        <svg
          width="22"
          height="22"
          viewBox="0 0 22 22"
          className="absolute left-0 top-0"
          style={{
            transform: `translate(${cursor.x}px, ${cursor.y}px)`,
            transition: instant ? "none" : `transform ${MOVE_MS}ms ${EASE}`,
          }}
        >
          <path d="M3 2l14 7-6 2-2 6z" fill="var(--ink)" stroke="#fff" strokeWidth={1.5} strokeLinejoin="round" />
        </svg>
      ) : null}
    </div>
  );
}
