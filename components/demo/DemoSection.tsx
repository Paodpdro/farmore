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

const STATUS_TONE = { online: "healthy", syncing: "neutral", offline: "danger" } as const;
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

  /* Live module stream: ~600ms per minute of data; frozen when motion is paused. */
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
    <Section
      id="demo"
      tone="raised"
      wide
      aria-labelledby="demo-heading"
      pad="py-20 md:py-24 lg:flex lg:min-h-[calc(100dvh-72px)] lg:items-center lg:py-3"
    >
      {/* ---------- explainer + walkthrough controls (one row on desktop) ---------- */}
      <div className="lg:flex lg:items-end lg:justify-between lg:gap-10">
        <div className="min-w-0">
          <Eyebrow number="02">Live demo</Eyebrow>
          <Heading id="demo-heading" as="h2" className="mt-3 max-w-[18ch] lg:max-w-none" text="From module to supper, in one screen." emphasis="one screen." />
          <Lede className="mt-3 [@media(min-width:1024px)_and_(max-height:820px)]:hidden">
            What a farmer sees between tasks: how the crop is doing, how much is coming, and one tap to sell or give the extra.
          </Lede>
        </div>
        <div className="mt-6 flex shrink-0 flex-wrap items-center gap-3 lg:mt-0">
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
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 lg:mt-3">
        <p aria-live="polite" className="min-h-14 text-lg leading-7 text-ink lg:min-h-7">
          {step ? (
            <>
              <span className="mr-2 font-mono text-base font-medium tabular-nums text-brand-text">
                {state.stepIndex + 1}/{demoScript.length}
              </span>
              {step.caption}
            </>
          ) : (
            <span className="text-ink-secondary">
              {state.playing ? "Starting…" : "Press Play, or try the app yourself. Tap anywhere in it to take over."}
            </span>
          )}
        </p>
        <Chip tone="neutral" dot>
          {SAMPLE_DATA_LABEL}
        </Chip>
      </div>

      {/* ---------- the farmer app: a desktop browser window (stacks to one column on phones) ---------- */}
      <div
        ref={frameRef}
        onPointerDownCapture={interrupt}
        onKeyDownCapture={onKeyDownCapture}
        className="relative mt-4 w-full overflow-hidden rounded-xl border border-line bg-surface-0 shadow-[var(--shadow-2)] lg:mt-3"
      >
        {/* window bar */}
        <div aria-hidden="true" className="hidden h-9 items-center gap-3 border-b border-line bg-surface-200 px-4 lg:flex">
          <span className="flex gap-1.5">
            <span className="size-2.5 rounded-full bg-line-strong/50" />
            <span className="size-2.5 rounded-full bg-line-strong/50" />
            <span className="size-2.5 rounded-full bg-line-strong/50" />
          </span>
          <span className="mx-auto flex h-6 w-[min(420px,50%)] items-center justify-center rounded-sm bg-surface-100 font-mono text-xs text-ink-muted">
            Farmore · farm app
          </span>
          <span className="w-[54px]" />
        </div>

        {/* app bar: farm, module status, tabs */}
        <div className="border-b border-line bg-surface-100 px-5 pb-3 pt-5 lg:flex lg:items-center lg:gap-6 lg:px-5 lg:py-2">
          <div className="flex items-start justify-between gap-3 lg:items-center lg:gap-5">
            <div className="min-w-0">
              <label htmlFor="demo-farm-select" className="sr-only">
                Farm
              </label>
              <div className="relative inline-flex max-w-full items-center">
                <select
                  id="demo-farm-select"
                  value={state.farmId}
                  onChange={(e) => dispatch({ type: "selectFarm", farmId: e.target.value })}
                  className="min-h-12 max-w-full cursor-pointer appearance-none truncate rounded-sm bg-transparent pr-8 text-2xl font-medium leading-tight text-ink hover:text-brand-text lg:min-h-10"
                >
                  {farms.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name}
                    </option>
                  ))}
                </select>
                <ChevronDown size={18} strokeWidth={1.5} aria-hidden="true" className="pointer-events-none absolute right-1 text-ink-secondary" />
              </div>
              <p className="text-base text-ink-secondary lg:hidden">
                {farm.area} · <span className="capitalize">{cropName}</span>
              </p>
            </div>
            <p className="hidden text-base text-ink-secondary lg:block">
              {farm.area} · <span className="capitalize">{cropName}</span>
            </p>
            <span id="demo-sensor-status" className="mt-2 inline-flex shrink-0 lg:mt-0" role="status">
              <Chip tone={STATUS_TONE[state.sensorStatus]} dot>
                Module {STATUS_LABEL[state.sensorStatus].toLowerCase()}
              </Chip>
            </span>
          </div>

          <div role="tablist" aria-label="Farm app" className="mt-3 grid grid-cols-2 gap-1 rounded-md bg-surface-200 p-1 lg:ml-auto lg:mt-0 lg:w-[280px]">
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
                  className={`min-h-12 rounded-sm text-lg font-medium transition-colors lg:min-h-10 lg:text-base ${
                    sel ? "bg-surface-100 text-brand-text shadow-[var(--shadow-1)]" : "text-ink-secondary hover:text-ink"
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
          className="p-4 pb-20 lg:p-4"
        >
          {state.tab === "today" ? <TodayView state={state} dispatch={dispatch} /> : <DetailsView state={state} dispatch={dispatch} />}
        </div>

          <div role="status" aria-live="polite" className="pointer-events-none absolute inset-x-0 bottom-4 z-20 flex justify-center px-4">
            {state.toast ? (
              <div className="pointer-events-auto flex items-center gap-3 rounded-md bg-ink px-4 py-3 text-base text-surface-0 shadow-[var(--shadow-2)]">
                <span>{state.toast.text}</span>
                {state.toast.undoMatchId ? (
                  <button
                    type="button"
                    onClick={() => dispatch({ type: "undoDecline", matchId: state.toast!.undoMatchId! })}
                    className="rounded-sm font-medium text-lime underline underline-offset-2"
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
    </Section>
  );
}
