"use client";

import { useCallback, useEffect, useReducer, useRef, useState, type KeyboardEvent } from "react";
import { Heading, Kicker, useMotionControls } from "@/components/shell";
import { AlertsPanel, BuyerNeeds } from "./AlertsPanel";
import { BatchQueue } from "./BatchQueue";
import { ControlBar } from "./ControlBar";
import { KpiRow } from "./KpiRow";
import { EventsLog, ReadingsLog } from "./Logs";
import { NodeStrip } from "./NodeStrip";
import { SensingChart } from "./SensingChart";
import { Summary } from "./Summary";
import { SensingScene, StationScene } from "./Scenes";
import { WalkthroughOverlay, useWalkthrough } from "./Walkthrough";
import { initialState, openAlerts, reducer, totals, waitingBatches } from "./state";

type TabId = "sensing" | "station" | "routes" | "log";
const TABS: { id: TabId; label: string }[] = [
  { id: "sensing", label: "Sensing" },
  { id: "station", label: "Station" },
  { id: "routes", label: "Routes" },
  { id: "log", label: "Log" },
];

/** Real milliseconds per simulated minute at 1x. 360 ticks, about 72 s; 4x runs it in 18 s. */
const TICK_MS = 200;

export function DemoSection() {
  const { reduced, userPaused } = useMotionControls();
  const [state, dispatch] = useReducer(reducer, initialState);
  const rootRef = useRef<HTMLDivElement>(null);
  const summaryRef = useRef<HTMLHeadingElement>(null);
  const [visible, setVisible] = useState(true);
  /** The 3D scenes mount the first time the demo is on screen and stay mounted. */
  const [seen, setSeen] = useState(false);
  const [tab, setTab] = useState<TabId>("sensing");
  const tabRefs = useRef<Partial<Record<TabId, HTMLButtonElement | null>>>({});

  /* Run only while the demo is on screen. */
  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      ([entry]) => {
        setVisible(entry.isIntersecting);
        if (entry.isIntersecting) setSeen(true);
      },
      { threshold: 0.05 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  /* The site's pause toggle holds the clock. Reduced motion only removes transitions; the run still works. */
  const holdReason = userPaused ? "motion" : !visible ? "offscreen" : null;
  const holding = holdReason !== null;

  useEffect(() => {
    if (state.phase !== "running" || holding) return;
    const id = setInterval(() => dispatch({ type: "tick" }), TICK_MS / state.speed);
    return () => clearInterval(id);
  }, [state.phase, state.speed, holding]);

  /* Focus: the summary when the day ends, the run button after a reset. */
  const phase = state.phase;
  const prevPhase = useRef(phase);
  useEffect(() => {
    if (prevPhase.current !== phase) {
      if (phase === "complete") summaryRef.current?.focus({ preventScroll: true });
      if (phase === "idle" && prevPhase.current !== "idle") document.getElementById("demo-run")?.focus();
      prevPhase.current = phase;
    }
  }, [phase]);

  const onRoute = useCallback((batchId: string, destId: string) => {
    dispatch({ type: "route", batchId, destId, by: "you" });
    // The clicked button leaves the card; keep keyboard focus on the batch.
    requestAnimationFrame(() => document.getElementById(`batch-${batchId}`)?.focus({ preventScroll: true }));
  }, []);

  const instant = reduced || userPaused;
  const walk = useWalkthrough({ state, dispatch, setTab, rootRef, instant });
  const { walking, stop: stopWalk } = walk;
  const startRun = () => {
    dispatch({ type: "start" });
    setTab("sensing");
    walk.start();
  };
  /** Any real pointer or key press hands control to the user. */
  const takeOver = () => {
    if (walking) stopWalk();
  };

  const jumpTo = useCallback((id: TabId) => {
    setTab(id);
    requestAnimationFrame(() => tabRefs.current[id]?.focus({ preventScroll: true }));
  }, []);

  const onTabKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    const i = TABS.findIndex((x) => x.id === tab);
    let n = -1;
    if (e.key === "ArrowRight") n = (i + 1) % TABS.length;
    else if (e.key === "ArrowLeft") n = (i - 1 + TABS.length) % TABS.length;
    else if (e.key === "Home") n = 0;
    else if (e.key === "End") n = TABS.length - 1;
    if (n < 0) return;
    e.preventDefault();
    jumpTo(TABS[n].id);
  };

  const t = totals(state);
  const announce = state.events.find((e) => e.kind === "alert" || e.kind === "batch" || e.kind === "done");
  const live = state.phase === "running" && !holding && !instant;
  const showSummary = state.phase === "complete" && !state.reviewing;
  const open = openAlerts(state);
  const badge: Partial<Record<TabId, number>> = {
    sensing: open.filter((a) => a.kind !== "shortage").length,
    station: waitingBatches(state).length,
  };
  const shortageOpen = open.some((a) => a.kind === "shortage");

  return (
    <section
      id="demo"
      aria-labelledby="demo-heading"
      className="bg-surface-100 text-ink md:flex md:h-[calc(100svh-64px)] md:min-h-[600px] md:flex-col"
    >
      <div
        ref={rootRef}
        onPointerDownCapture={takeOver}
        onKeyDownCapture={(e) => {
          if (!["Tab", "Shift", "Control", "Alt", "Meta"].includes(e.key)) takeOver();
        }}
        className="relative mx-auto flex w-full max-w-[1200px] flex-col gap-3 px-5 py-3 md:min-h-0 md:flex-1 md:px-8" data-testid="demo-root">
        <div className="flex flex-wrap items-baseline gap-x-4 gap-y-0">
          <Kicker>Live demo</Kicker>
          <Heading id="demo-heading" size="h2" as="h2">
            Watch a harvest day at the hub
          </Heading>
        </div>

        <p className="sr-only" role="status" aria-live="polite">
          {announce ? announce.text : ""}
        </p>

        <ControlBar state={state} dispatch={dispatch} onRun={startRun} caption={walk.caption} holdReason={state.phase === "running" ? holdReason : null} />
        <KpiRow t={t} />

        <div className="flex flex-col gap-2 md:min-h-0 md:flex-1">
          {showSummary ? (
            <div className="md:min-h-0 md:flex-1 md:overflow-auto">
              <Summary ref={summaryRef} state={state} dispatch={dispatch} />
            </div>
          ) : (
            <>
              <div role="tablist" aria-label="Demo views" className="flex flex-wrap items-center gap-1 border-b border-line">
                {TABS.map((x) => {
                  const selected = tab === x.id;
                  const n = badge[x.id] ?? 0;
                  return (
                    <button
                      key={x.id}
                      ref={(el) => {
                        tabRefs.current[x.id] = el;
                      }}
                      id={`demo-tab-${x.id}`}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      aria-controls={`demo-panel-${x.id}`}
                      tabIndex={selected ? 0 : -1}
                      onClick={() => setTab(x.id)}
                      onKeyDown={onTabKey}
                      data-testid={`demo-tab-${x.id}`}
                      className="-mb-px flex h-10 items-center gap-2 border-b-2 px-3 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--focus)]"
                      style={{
                        borderColor: selected ? "var(--brand-text)" : "transparent",
                        color: selected ? "var(--brand-text)" : "var(--ink-secondary)",
                        transition: reduced ? "none" : "color 150ms cubic-bezier(0.22,1,0.36,1), border-color 150ms cubic-bezier(0.22,1,0.36,1)",
                      }}
                    >
                      {x.label}
                      {n > 0 ? (
                        <span className="fm-chip fm-chip-warning !h-5 !px-2 text-xs before:!hidden" data-testid={`demo-badge-${x.id}`}>
                          {n}
                          <span className="sr-only"> need attention</span>
                        </span>
                      ) : null}
                    </button>
                  );
                })}
                {state.phase === "complete" ? (
                  <button type="button" className="fm-btn fm-btn-sm ml-auto" onClick={() => dispatch({ type: "review", on: false })}>
                    Show summary
                  </button>
                ) : null}
              </div>

              {TABS.map((x) => (
                <div
                  key={x.id}
                  id={`demo-panel-${x.id}`}
                  role="tabpanel"
                  aria-labelledby={`demo-tab-${x.id}`}
                  hidden={tab !== x.id}
                  tabIndex={-1}
                  className="md:min-h-0 md:flex-1"
                >
                  {tab !== x.id ? null : x.id === "sensing" ? (
                    <div className="grid grid-cols-1 gap-3 md:h-full md:min-h-0 lg:grid-cols-3">
                      <div className="min-w-0 md:min-h-0 lg:col-span-2">
                        <SensingChart state={state} />
                      </div>
                      <div className="flex min-w-0 flex-col gap-3 md:min-h-0">
                        <SensingScene state={state} mount={seen} live={live} />
                        <NodeStrip state={state} />
                        <AlertsPanel mode="sensing" state={state} dispatch={dispatch} onRoute={onRoute} onJump={() => jumpTo("station")} />
                      </div>
                    </div>
                  ) : x.id === "station" ? (
                    <div className="grid grid-cols-1 gap-3 md:h-full md:min-h-0 lg:grid-cols-[1fr_300px]">
                      <div className="min-w-0 md:min-h-0">
                        <BatchQueue
                          state={state}
                          dispatch={dispatch}
                          onRoute={onRoute}
                          reduced={reduced}
                          top={shortageOpen ? <AlertsPanel mode="station" state={state} dispatch={dispatch} onRoute={onRoute} /> : null}
                        />
                      </div>
                      <StationScene state={state} mount={seen} live={live} />
                    </div>
                  ) : x.id === "routes" ? (
                    <div className="grid grid-cols-1 gap-3 md:h-full md:min-h-0 lg:grid-cols-2">
                      <BuyerNeeds state={state} reduced={reduced} />
                      <EventsLog state={state} />
                    </div>
                  ) : (
                    <ReadingsLog state={state} />
                  )}
                </div>
              ))}
            </>
          )}
        </div>
        <WalkthroughOverlay cursor={walk.cursor} ring={walk.ring} instant={instant} />
      </div>
    </section>
  );
}
