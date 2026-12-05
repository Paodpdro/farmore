"use client";

import { useEffect, useRef, type KeyboardEvent } from "react";
import { ChevronDown, Play, RotateCcw } from "lucide-react";
import { Button, Chip, Eyebrow, Heading, Lede, Section, useMotionPaused } from "@/components/shell";
import { SAMPLE_DATA_LABEL, cropLabel, demoScript, farmById, farms, type DemoTab } from "@/lib/mock-data";
import { DetailsView } from "./DetailsView";
import { TodayView } from "./TodayView";
import { Highlight, useWalkthrough } from "./Walkthrough";
import { useDemoStore } from "./store";

const TABS: { id: DemoTab; label: string }[] = [
  { id: "today", label: "Today" },
  { id: "details", label: "Details" },
];

const STATUS_TONE = { online: "healthy", syncing: "surplus", offline: "shortage" } as const;
const STATUS_LABEL = { online: "Online", syncing: "Syncing", offline: "Offline" } as const;

export function DemoSection() {
  const paused = useMotionPaused();
  const pausedRef = useRef(paused);
  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  const { state, dispatch } = useDemoStore();
  const frameRef = useRef<HTMLDivElement>(null);
  const { play, stop, clear } = useWalkthrough(dispatch, pausedRef);
  /* Playback can be stopped from outside (e.g. the hero map selects a farm): drop pending steps. */
  useEffect(() => {
    if (!state.playing) clear();
  }, [state.playing, clear]);
  const tabRefs = useRef<Partial<Record<DemoTab, HTMLButtonElement | null>>>({});

  /* Live sensor stream: ~600ms per minute of data; frozen when motion is paused. */
  const streaming = !paused && state.sensorStatus !== "offline" && (state.tab === "details" || state.playing);
  useEffect(() => {
    if (!streaming) return;
    const id = setInterval(() => dispatch({ type: "tick" }), state.playing ? 150 : 600);
    return () => clearInterval(id);
  }, [streaming, state.playing, dispatch]);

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
  }, [state.matches, state.playing, paused, dispatch]);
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
  }, [toastId, dispatch]);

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
  const farm = farmById(state.farmId);
  const cropName = cropLabel[farm.crop].plural;

  return (
    <Section id="demo" tone="tint" aria-labelledby="demo-heading">
      <div className="grid items-start gap-10 lg:grid-cols-[1fr_440px] lg:gap-16">
        {/* ---------- explainer + walkthrough controls ---------- */}
        <div className="lg:sticky lg:top-28">
          <Eyebrow number="02">Live demo</Eyebrow>
          <Heading id="demo-heading" as="h2" className="mt-4 max-w-[18ch]" text="From sensor to supper, in one screen." emphasis="one screen." />
          <Lede className="mt-4">
            What a farmer sees between tasks: how the crop is doing, how much is coming, and one tap to sell or give the extra.
          </Lede>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button
              size="lg"
              onClick={play}
              aria-label={state.playing ? "Walkthrough playing. Click anywhere in the app to stop." : "Play walkthrough"}
              icon={<Play size={16} strokeWidth={1.5} />}
            >
              {state.playing ? "Playing…" : "Play walkthrough"}
            </Button>
            <Button
              size="lg"
              variant="secondary"
              icon={<RotateCcw size={16} strokeWidth={1.5} />}
              onClick={() => {
                clear();
                dispatch({ type: "reset" });
              }}
            >
              Reset
            </Button>
          </div>
          <p aria-live="polite" className="mt-5 min-h-14 max-w-[44ch] text-lg text-ink">
            {step ? (
              <>
                <span className="mr-2 font-medium tabular-nums text-primary">
                  {state.stepIndex + 1}/{demoScript.length}
                </span>
                {step.caption}
              </>
            ) : (
              <span className="text-ink-muted">
                {state.playing ? "Starting…" : "Press Play, or try the app yourself. Tap anywhere in it to take over."}
              </span>
            )}
          </p>
          <Chip tone="neutral" dot className="mt-4">
            {SAMPLE_DATA_LABEL}
          </Chip>
        </div>

        {/* ---------- the farmer app, phone-sized ---------- */}
        <div
          ref={frameRef}
          onPointerDownCapture={interrupt}
          onKeyDownCapture={onKeyDownCapture}
          className="relative mx-auto w-full max-w-[440px] overflow-hidden rounded-[1.75rem] border border-line bg-bg shadow-lg"
        >
          <div className="border-b border-line bg-white px-5 pb-3 pt-5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <label htmlFor="demo-farm-select" className="sr-only">
                  Farm
                </label>
                <div className="relative inline-flex max-w-full items-center">
                  <select
                    id="demo-farm-select"
                    value={state.farmId}
                    onChange={(e) => dispatch({ type: "selectFarm", farmId: e.target.value })}
                    className="min-h-12 max-w-full cursor-pointer appearance-none truncate rounded-sm bg-transparent pr-8 font-display text-2xl leading-tight text-ink hover:text-primary"
                  >
                    {farms.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown size={18} strokeWidth={1.5} aria-hidden="true" className="pointer-events-none absolute right-1 text-ink-muted" />
                </div>
                <p className="text-base text-ink-muted">
                  {farm.area} · <span className="capitalize">{cropName}</span>
                </p>
              </div>
              <span id="demo-sensor-status" className="mt-2 inline-flex shrink-0" role="status">
                <Chip tone={STATUS_TONE[state.sensorStatus]} dot>
                  Sensor {STATUS_LABEL[state.sensorStatus].toLowerCase()}
                </Chip>
              </span>
            </div>

            <div role="tablist" aria-label="Farm app" className="mt-3 grid grid-cols-2 gap-1 rounded-md bg-bg-deep p-1">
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
                    className={`min-h-12 rounded-sm text-lg font-medium transition-colors ${
                      sel ? "bg-white text-primary shadow-sm" : "text-ink-muted hover:text-ink"
                    }`}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div
            role="tabpanel"
            id={`demo-panel-${state.tab}`}
            aria-labelledby={`demo-tab-${state.tab}`}
            tabIndex={0}
            className="min-h-[640px] p-4 pb-20"
          >
            {state.tab === "today" ? <TodayView state={state} dispatch={dispatch} /> : <DetailsView state={state} dispatch={dispatch} />}
          </div>

          <div role="status" aria-live="polite" className="pointer-events-none absolute inset-x-0 bottom-4 z-20 flex justify-center px-4">
            {state.toast ? (
              <div className="pointer-events-auto flex items-center gap-3 rounded-md bg-ink px-4 py-3 text-base text-on-ink shadow-lg">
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

          <Highlight
            frameRef={frameRef}
            targetId={step?.target ?? null}
            active={state.playing && step !== null}
            instant={paused}
            depKey={`${state.tab}-${state.matches.length}-${state.stepIndex}`}
          />
        </div>
      </div>
    </Section>
  );
}
