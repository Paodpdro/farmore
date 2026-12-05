"use client";

import { useEffect, useReducer, useRef, type KeyboardEvent } from "react";
import { Button, Chip, Eyebrow, Heading, Lede, Section, useMotionPaused } from "@/components/shell";
import {
  SAMPLE_DATA_LABEL,
  cropLabel,
  demoScript,
  heroFarm,
  type DemoTab,
} from "@/lib/mock-data";
import { ForecastPanel } from "./ForecastPanel";
import { MarketplacePanel } from "./MarketplacePanel";
import { OverviewPanel } from "./OverviewPanel";
import { SensorsPanel } from "./SensorsPanel";
import { Highlight, useWalkthrough } from "./Walkthrough";
import { initialState, reducer } from "./state";

const TABS: { id: DemoTab; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "sensors", label: "Sensors" },
  { id: "forecast", label: "Forecast" },
  { id: "marketplace", label: "Marketplace" },
];

const STATUS_TONE = { online: "healthy", syncing: "surplus", offline: "shortage" } as const;
const STATUS_LABEL = { online: "Online", syncing: "Syncing", offline: "Offline" } as const;

export function DemoSection() {
  const paused = useMotionPaused();
  const pausedRef = useRef(paused);
  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  const [state, dispatch] = useReducer(reducer, initialState);
  const frameRef = useRef<HTMLDivElement>(null);
  const { play, stop, clear } = useWalkthrough(dispatch, pausedRef);
  const tabRefs = useRef<Partial<Record<DemoTab, HTMLButtonElement | null>>>({});

  /* Live sensor stream: ~600ms per minute of data; frozen when motion is paused. */
  const streaming = !paused && state.sensorStatus !== "offline" && (state.tab === "sensors" || state.playing);
  useEffect(() => {
    if (!streaming) return;
    const id = setInterval(() => dispatch({ type: "tick" }), state.playing ? 150 : 600);
    return () => clearInterval(id);
  }, [streaming, state.playing]);

  /* Accepted -> in transit -> delivered on ~1.5s timers (script drives it while playing). */
  const timers = useRef(new Map<string, ReturnType<typeof setTimeout>>());
  useEffect(() => {
    const map = timers.current;
    if (state.playing) {
      map.forEach(clearTimeout);
      map.clear();
      return;
    }
    const live = new Set<string>();
    for (const m of state.matches) {
      if (m.status !== "accepted" && m.status !== "in_transit") continue;
      const key = `${m.id}:${m.status}`;
      live.add(key);
      if (map.has(key)) continue;
      const next = m.status === "accepted" ? "in_transit" : "delivered";
      map.set(
        key,
        setTimeout(() => {
          map.delete(key);
          dispatch({ type: "advanceMatch", matchId: m.id, status: next });
        }, paused ? 200 : 1500),
      );
    }
    map.forEach((t, key) => {
      if (!live.has(key)) {
        clearTimeout(t);
        map.delete(key);
      }
    });
  }, [state.matches, state.playing, paused]);
  useEffect(() => {
    const map = timers.current;
    return () => {
      map.forEach(clearTimeout);
      map.clear();
    };
  }, []);

  /* Toast auto-dismiss */
  const toastId = state.toast?.id;
  useEffect(() => {
    if (toastId === undefined) return;
    const t = setTimeout(() => dispatch({ type: "dismissToast" }), 5500);
    return () => clearTimeout(t);
  }, [toastId]);

  const interrupt = () => {
    if (state.playing) stop();
  };
  const onKeyDownCapture = (e: KeyboardEvent) => {
    if (["Tab", "Shift", "Control", "Alt", "Meta"].includes(e.key)) return;
    interrupt();
  };

  const onTabKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    const i = TABS.findIndex((t) => t.id === state.tab);
    let n = -1;
    if (e.key === "ArrowRight") n = (i + 1) % TABS.length;
    else if (e.key === "ArrowLeft") n = (i - 1 + TABS.length) % TABS.length;
    else if (e.key === "Home") n = 0;
    else if (e.key === "End") n = TABS.length - 1;
    if (n < 0) return;
    e.preventDefault();
    const id = TABS[n].id;
    dispatch({ type: "selectTab", tab: id });
    tabRefs.current[id]?.focus();
  };

  const step = state.stepIndex >= 0 ? demoScript[state.stepIndex] : null;
  const farmSlug = heroFarm.id.replace(/^farm-/, "");
  const cropName = cropLabel[heroFarm.crop].plural;

  return (
    <Section id="demo" tone="deep" aria-labelledby="demo-heading">
      <Eyebrow number="02">Live demo</Eyebrow>
      <Heading id="demo-heading" as="h2" className="mt-4 max-w-[18ch]" text="From sensor to supper, in one screen." emphasis="one screen." />
      <Lede className="mt-4">
        Follow a single {heroFarm.crop} harvest from a field sensor to a kitchen. Every button works.
      </Lede>

      <div
        ref={frameRef}
        onPointerDownCapture={interrupt}
        onKeyDownCapture={onKeyDownCapture}
        className="relative mt-10 overflow-hidden rounded-lg border border-line bg-white shadow-[0_24px_60px_-30px] shadow-ink/30"
      >
        {/* browser chrome */}
        <div className="flex items-center gap-3 border-b border-line bg-bg px-4 py-2.5">
          <div aria-hidden="true" className="flex gap-1.5">
            <span className="size-2.5 rounded-full bg-alert/70" />
            <span className="size-2.5 rounded-full bg-accent/80" />
            <span className="size-2.5 rounded-full bg-primary/70" />
          </div>
          <div className="min-w-0 flex-1 truncate rounded-full border border-line bg-white px-3 py-1 text-center text-xs text-ink-muted">
            app.farmore.qa/farm/{farmSlug}
          </div>
          <span className="shrink-0 rounded-full bg-ink px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-on-ink">
            {SAMPLE_DATA_LABEL}
          </span>
        </div>

        {/* walkthrough controls + caption (outside the mock app) */}
        <div className="flex flex-wrap items-center gap-3 border-b border-line bg-primary-soft/60 px-4 py-2">
          <div className="flex gap-2">
            <Button
              size="sm"
              onClick={play}
              disabled={false}
              aria-label={state.playing ? "Walkthrough playing. Click anywhere to stop." : "Play walkthrough"}
              icon={
                <svg width="10" height="10" viewBox="0 0 10 10" fill="currentColor"><path d="M2 1l7 4-7 4z" /></svg>
              }
            >
              {state.playing ? "Playing…" : "Play walkthrough"}
            </Button>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                clear();
                dispatch({ type: "reset" });
              }}
            >
              Reset
            </Button>
          </div>
          <p aria-live="polite" className="min-h-5 min-w-0 basis-full text-sm text-ink sm:basis-0 sm:flex-1">
            {step ? (
              <>
                <span className="mr-2 font-medium tabular-nums text-primary-deep">
                  {state.stepIndex + 1} / {demoScript.length}
                </span>
                {step.caption}
              </>
            ) : (
              <span className="text-ink-muted">
                {state.playing ? "Starting…" : "Press Play walkthrough, or click around. Click anywhere to take over."}
              </span>
            )}
          </p>
        </div>

        {/* mock app */}
        <div className="relative bg-bg">
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-line bg-white px-4 py-3">
            <div className="min-w-0">
              <p className="font-display text-xl leading-tight text-ink">{heroFarm.name}</p>
              <p className="text-xs text-ink-muted">
                {heroFarm.area} · <span className="capitalize">{cropName}</span> · Sensor{" "}
                <span className="font-mono text-ink">{heroFarm.sensorId}</span>
              </p>
            </div>
            <span id="demo-sensor-status" className="inline-flex" role="status">
              <Chip tone={STATUS_TONE[state.sensorStatus]} dot>
                Sensor {STATUS_LABEL[state.sensorStatus]}
              </Chip>
            </span>
          </div>

          <div role="tablist" aria-label="Farm dashboard" className="flex gap-1 overflow-x-auto border-b border-line bg-white px-3">
            {TABS.map((t) => {
              const sel = state.tab === t.id;
              return (
                <button
                  key={t.id}
                  ref={(el) => {
                    tabRefs.current[t.id] = el;
                  }}
                  id={`demo-tab-${t.id}`}
                  role="tab"
                  type="button"
                  aria-selected={sel}
                  aria-controls={`demo-panel-${t.id}`}
                  tabIndex={sel ? 0 : -1}
                  onClick={() => dispatch({ type: "selectTab", tab: t.id })}
                  onKeyDown={onTabKey}
                  className={`-mb-px whitespace-nowrap border-b-2 px-3 py-2.5 text-sm font-medium transition-colors ${
                    sel ? "border-primary text-ink" : "border-transparent text-ink-muted hover:text-ink"
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>

          <div
            role="tabpanel"
            id={`demo-panel-${state.tab}`}
            aria-labelledby={`demo-tab-${state.tab}`}
            tabIndex={0}
            className="min-h-[392px] p-4"
          >
            {state.tab === "overview" ? <OverviewPanel state={state} /> : null}
            {state.tab === "sensors" ? <SensorsPanel state={state} motionPaused={paused} /> : null}
            {state.tab === "forecast" ? <ForecastPanel state={state} /> : null}
            {state.tab === "marketplace" ? <MarketplacePanel state={state} dispatch={dispatch} /> : null}
          </div>

          <div role="status" aria-live="polite" className="pointer-events-none absolute inset-x-0 bottom-3 z-20 flex justify-center px-3">
            {state.toast ? (
              <div className="pointer-events-auto flex items-center gap-3 rounded-full bg-ink px-4 py-2 text-sm text-on-ink shadow-lg">
                <span>{state.toast.text}</span>
                {state.toast.undoMatchId ? (
                  <button
                    type="button"
                    onClick={() => dispatch({ type: "undoDecline", matchId: state.toast!.undoMatchId! })}
                    className="rounded-sm font-semibold text-accent underline underline-offset-2"
                  >
                    Undo
                  </button>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>

        <Highlight
          frameRef={frameRef}
          targetId={step?.target ?? null}
          active={state.playing && step !== null}
          instant={paused}
          depKey={`${state.tab}-${state.matches.length}-${state.stepIndex}`}
        />
      </div>
    </Section>
  );
}
