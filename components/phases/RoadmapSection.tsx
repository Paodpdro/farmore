"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button, Chip, ChapterNumber, CountUp, Eyebrow, Heading, Reveal, Section, useMotionPaused } from "@/components/shell";
import { SAMPLE_LABEL, demoBatch, sellableKg, type GradeId } from "@/lib/mock-data";

/** Grade colours from the design system, always shown with the grade's name. */
const GRADE_FILL: Record<GradeId, string> = {
  fresh: "bg-grade-fresh",
  imperfect: "bg-leaf-green",
  processing: "bg-grade-process",
  unsafe: "bg-line-strong",
};
import { MatchFlow } from "./MatchFlow";
import { LoopDiagram } from "./LoopDiagram";

type Phase = {
  n: 1 | 2 | 3;
  id: string;
  title: string;
  chip: ReactNode;
  sentence: string;
  values?: { who: string; what: string }[];
};

const PHASES: Phase[] = [
  {
    n: 1,
    id: "roadmap-monitor",
    title: "Measure",
    chip: (
      <Chip tone="healthy" dot>
        In the demo
      </Chip>
    ),
    sentence: "The Farmore module measures each batch: its sensors read weight, firmness and Brix, and its camera checks size and condition. Then it sorts the batch into grades.",
    values: [
      { who: "Farmers", what: "proof of quality for every batch." },
      { who: "Buyers", what: "know exactly what they are getting." },
    ],
  },
  {
    n: 2,
    id: "roadmap-match",
    title: "Match",
    chip: (
      <Chip tone="healthy" dot>
        In the demo
      </Chip>
    ),
    sentence: "The Network sends each grade to the buyer who needs it: hotel kitchens, caterers, F&B outlets and processors.",
    values: [
      { who: "Farmers", what: "earn more from what they already grow." },
      { who: "F&B", what: "the right grade at the right price." },
    ],
  },
  {
    n: 3,
    id: "roadmap-loop",
    title: "Loop",
    chip: <Chip tone="neutral">Vision</Chip>,
    sentence: "The long-term vision: kitchen waste returns to farms as compost.",
    values: [
      { who: "Farmers", what: "lower fertiliser costs." },
      { who: "F&B", what: "a responsible outlet for food waste." },
    ],
  },
];

function Kpi({ label, value, unit }: { label: string; value: number; unit: string }) {
  return (
    <div className="rounded-md border border-line bg-white p-3 sm:p-4">
      <p className="text-sm leading-snug text-ink-secondary">{label}</p>
      <p className="mt-1 font-display text-2xl leading-none text-ink sm:text-3xl">
        <CountUp value={value} />
        <span className="text-base sm:text-lg"> {unit}</span>
      </p>
    </div>
  );
}

function Visual({ n }: { n: Phase["n"] }) {
  if (n === 1) {
    return (
      <div className="rounded-lg border border-primary/25 bg-white/80 p-5 md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-lg font-medium text-ink">
            Batch {demoBatch.id}, graded
          </p>
          <Chip tone="neutral" dot className="border border-line">
            {SAMPLE_LABEL}
          </Chip>
        </div>
        <div className="mt-4 flex h-5 overflow-hidden rounded-sm" role="img" aria-label={demoBatch.grades.map((g) => `${g.name} ${g.kg} kg`).join(", ")}>
          {demoBatch.grades.map((g) => (
            <div key={g.id} className={GRADE_FILL[g.id]} style={{ width: `${(g.kg / demoBatch.kg) * 100}%` }} />
          ))}
        </div>
        <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 text-base text-ink-secondary">
          {demoBatch.grades.map((g) => (
            <li key={g.id} className="flex items-center gap-2">
              <span aria-hidden="true" className={`size-3 shrink-0 rounded-sm ${GRADE_FILL[g.id]}`} />
              {g.name} · {g.kg} kg
            </li>
          ))}
        </ul>
        <div className="mt-4 grid grid-cols-3 gap-2 sm:gap-3">
          <Kpi label="Measured" value={demoBatch.kg} unit="kg" />
          <Kpi label="Sellable" value={sellableKg} unit="kg" />
          <Kpi label="Grades" value={3} unit="" />
        </div>
      </div>
    );
  }
  if (n === 2) {
    return (
      <div className="rounded-lg border border-line bg-white/70 p-5 md:p-6">
        <div className="mb-3 flex justify-end">
          <Chip tone="neutral" dot className="border border-line">
            {SAMPLE_LABEL}
          </Chip>
        </div>
        <MatchFlow />
      </div>
    );
  }
  return (
    <div className="flex flex-col items-center rounded-lg border-2 border-dashed border-primary/30 p-6 md:p-10">
      <LoopDiagram className="flex w-full justify-center" />
      <p className="mt-3 text-sm text-ink-secondary">Illustration · hover a step</p>
    </div>
  );
}

export function RoadmapSection() {
  const paused = useMotionPaused();
  const [active, setActive] = useState(0);
  const rows = useRef<(HTMLElement | null)[]>([]);

  // the phase crossing the middle of the screen drives the step-through control
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.index));
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    rows.current.forEach((r) => r && io.observe(r));
    return () => io.disconnect();
  }, []);

  const go = (i: number) => {
    const n = Math.max(0, Math.min(PHASES.length - 1, i));
    setActive(n);
    rows.current[n]?.scrollIntoView({ behavior: paused ? "auto" : "smooth", block: "center" });
  };

  return (
    <Section id="roadmap" tone="base" aria-labelledby="roadmap-heading">
      <Reveal>
        <Eyebrow number="05">Roadmap</Eyebrow>
        <Heading id="roadmap-heading" className="mt-5 max-w-[18ch]" text="From measured batch to closed loop." emphasis="closed loop." />
      </Reveal>

      {/* step-through control: sticks under the nav while the rows scroll past */}
      <nav aria-label="Roadmap phases" className="sticky top-20 z-20 mt-10 flex justify-center">
        <div className="flex items-center gap-1 rounded-md border border-line bg-surface-100 p-1 shadow-[var(--shadow-1)] backdrop-blur">
          <button
            type="button"
            onClick={() => go(active - 1)}
            disabled={active === 0}
            aria-label="Previous phase"
            className="inline-flex size-10 items-center justify-center rounded-sm text-ink hover:bg-surface-200 disabled:opacity-30"
          >
            <ChevronLeft size={18} strokeWidth={1.5} aria-hidden="true" />
          </button>
          {PHASES.map((p, i) => (
            <button
              key={p.id}
              type="button"
              onClick={() => go(i)}
              aria-current={active === i ? "step" : undefined}
              aria-label={`Phase ${p.n}: ${p.title}`}
              className={`h-10 rounded-sm px-4 font-display text-lg tabular-nums transition-colors ${
                active === i ? "bg-ink text-on-ink" : "text-ink-secondary hover:bg-white hover:text-ink"
              }`}
            >
              {String(p.n).padStart(2, "0")}
              {active === i ? <span className="ml-2 hidden font-sans text-base sm:inline">{p.title}</span> : null}
            </button>
          ))}
          <button
            type="button"
            onClick={() => go(active + 1)}
            disabled={active === PHASES.length - 1}
            aria-label="Next phase"
            className="inline-flex size-10 items-center justify-center rounded-sm text-ink hover:bg-surface-200 disabled:opacity-30"
          >
            <ChevronRight size={18} strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>
      </nav>

      <ol className="mt-12 space-y-20 md:space-y-28">
        {PHASES.map((p, i) => {
          const flip = i % 2 === 1;
          const vision = p.n === 3;
          return (
            <li
              key={p.id}
              id={p.id}
              data-index={i}
              ref={(el) => {
                rows.current[i] = el;
              }}
              className="scroll-mt-40"
            >
              <Reveal className="grid items-center gap-8 lg:grid-cols-2 lg:gap-14">
                <div className={flip ? "lg:order-2" : ""}>
                  <Visual n={p.n} />
                </div>
                <div className={flip ? "lg:order-1" : ""}>
                  <ChapterNumber n={p.n} tone={p.n === 1 ? "strong" : p.n === 2 ? "medium" : "faint"} />
                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <h3 className={`font-display text-[2rem] leading-tight lg:text-[2.5rem] ${vision ? "text-ink-secondary" : "text-ink"}`}>{p.title}</h3>
                    {p.chip}
                  </div>
                  <p className="mt-3 max-w-[40ch] text-xl leading-relaxed text-ink-secondary">{p.sentence}</p>
                  {p.values ? (
                    <dl className="mt-5 space-y-1.5 text-lg">
                      {p.values.map((v) => (
                        <div key={v.who} className="flex flex-wrap gap-x-2">
                          <dt className="font-semibold text-ink">{v.who}:</dt>
                          <dd className="text-ink-secondary">{v.what}</dd>
                        </div>
                      ))}
                    </dl>
                  ) : null}
                  {p.n === 1 ? (
                    <Button variant="ghost" href="#demo" className="-ml-4 mt-4">
                      See it in the demo
                    </Button>
                  ) : null}
                </div>
              </Reveal>
            </li>
          );
        })}
      </ol>
    </Section>
  );
}
