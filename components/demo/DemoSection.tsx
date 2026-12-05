"use client";

import { useEffect, useRef, type KeyboardEvent } from "react";
import { Play, RotateCcw } from "lucide-react";
import { Button, Chip, Eyebrow, Heading, Lede, Section, useMotionPaused } from "@/components/shell";
import { SAMPLE_DATA_LABEL, demoBatch, demoScript, farmById, type DemoTab } from "@/lib/mock-data";
import { DetailsView } from "./DetailsView";
import { TodayView } from "./TodayView";
import { Highlight, useWalkthrough } from "./Walkthrough";
import { useDemoStore } from "./store";

const TABS: { id: DemoTab; label: string }[] = [
  { id: "today", label: "Today" },
  { id: "details", label: "Details" },
];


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
  const farm = farmById(demoBatch.farmId);

  return (
    <Section
      id="demo"
      tone="tint"
      aria-labelledby="demo-heading"
      pad="py-[72px] md:py-24 lg:flex lg:min-h-[calc(100dvh-72px)] lg:items-center lg:py-3"
    >
      {/* ---------- explainer + walkthrough controls ---------- */}
      <div>
        <Eyebrow number="02">Live demo</Eyebrow>
        <Heading id="demo-heading" as="h2" className="mt-4 max-w-[18ch] lg:mt-3 lg:max-w-none" text="From batch to buyer, in one screen." emphasis="one screen." />
        <div className="lg:mt-2 lg:flex lg:items-start lg:justify-between lg:gap-10">
          <div className="min-w-0">
            <Lede className="mt-4 lg:mt-0 lg:max-w-[60ch] [@media(min-width:1024px)_and_(max-height:820px)]:hidden">
              A batch goes into the Farmore module. It is measured, split into grades, and matched to the right buyer for each one.
            </Lede>
            <p aria-live="polite" className="mt-3 min-h-14 text-lg leading-snug text-ink lg:mt-1 lg:min-h-0 lg:py-2.5">
              {step ? (
                <>
                  <span className="mr-2 font-medium tabular-nums text-primary">
                    {state.stepIndex + 1}/{demoScript.length}
                  </span>
                  {step.caption}
                </>
              ) : (
                <span className="text-ink-muted">{state.playing ? "Starting…" : "Press Play, or try it yourself. Tap the app to take over."}</span>
              )}
            </p>
          </div>
          <div className="mt-4 flex shrink-0 flex-wrap gap-3 lg:mt-0">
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
      </div>

      {/* ---------- the farmer app: phone-sized on phones, a wide screen on desktop ---------- */}
      <div
        ref={frameRef}
        onPointerDownCapture={interrupt}
        onKeyDownCapture={onKeyDownCapture}
        className="relative mx-auto mt-6 w-full max-w-[440px] overflow-hidden rounded-[1.75rem] border border-line bg-bg shadow-lg lg:mt-3 lg:max-w-none lg:rounded-xl"
      >
        <div className="border-b border-line bg-white px-5 pb-3 pt-5 lg:flex lg:items-center lg:justify-between lg:gap-6 lg:py-2.5">
          <div className="flex items-start justify-between gap-3 lg:items-center lg:gap-4">
            <div className="min-w-0">
              <p className="font-display text-2xl leading-tight text-ink">{farm.name}</p>
              <p className="text-base text-ink-muted">{farm.area} · Batch checked by Farmore module</p>
            </div>
            <span className="mt-1 inline-flex shrink-0 flex-col items-end gap-1.5 lg:mt-0 lg:flex-row lg:items-center">
              <Chip tone="healthy" dot>
                Module ready
              </Chip>
              <Chip tone="neutral" dot className="hidden border border-line lg:inline-flex">
                {SAMPLE_DATA_LABEL}
              </Chip>
            </span>
          </div>

          <div role="tablist" aria-label="Farm app" className="mt-3 grid grid-cols-2 gap-1 rounded-md bg-bg-deep p-1 lg:mt-0 lg:w-[320px]">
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
          className="p-4 pb-20 lg:p-3"
        >
          {state.tab === "today" ? <TodayView state={state} dispatch={dispatch} /> : <DetailsView state={state} dispatch={dispatch} />}
        </div>

        <div role="status" aria-live="polite" className="pointer-events-none absolute inset-x-0 bottom-4 z-20 flex justify-center px-4">
          {state.toast ? (
            <div className="pointer-events-auto flex items-center gap-3 rounded-md bg-ink px-4 py-3 text-base text-on-ink shadow-lg">
              <span>{state.toast.text}</span>
            </div>
          ) : null}
        </div>

        <Highlight
          frameRef={frameRef}
          targetId={step?.target ?? null}
          active={state.playing && step !== null}
          instant={paused}
          depKey={`${state.tab}-${state.phase}-${state.sent.length}-${state.stepIndex}`}
        />
      </div>
      <Chip tone="neutral" dot className="mt-4 lg:hidden">
        {SAMPLE_DATA_LABEL}
      </Chip>
    </Section>
  );
}
