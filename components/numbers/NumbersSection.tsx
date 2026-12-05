"use client";

import { useId, useState } from "react";
import { ArrowUp } from "lucide-react";
import { CountUp, Eyebrow, Heading, Reveal, RevealGroup, RevealItem, Section, useMotionPaused } from "@/components/shell";
import { useInViewOnce } from "@/components/charts/useInViewOnce";
import { useDemoStore } from "@/components/demo/store";
import { allMatches, isCommitted, surplusOf } from "@/components/demo/state";
import { SAMPLE_LABEL, farms } from "@/lib/mock-data";
import { HOUSEHOLD_WASTE_T, lossByStage, wasteStats, type Source, type Stat } from "@/lib/stats";

/* Footnote numbers, in order of first use on the page. */
const NOTE = { unep: 1, fao: 2 } as const;

function SourceNote({ source, n }: { source: Source; n: number }) {
  return (
    <p className="text-sm leading-snug text-on-ink-muted">
      <sup className="mr-0.5">{n}</sup>
      Source:{" "}
      <a href={source.href} target="_blank" rel="noopener noreferrer" className="text-primary-soft underline underline-offset-2 hover:text-on-ink">
        {source.label}
      </a>
    </p>
  );
}

/* ---------- stat tiles ---------- */

function StatTile({ stat }: { stat: Stat }) {
  if (stat.value === null || !stat.source) {
    return (
      <div className="flex h-full flex-col rounded-lg border border-dashed border-forest-line p-6">
        <p className="font-display text-[2rem] leading-tight text-on-ink-muted">[STAT — source needed]</p>
        <p className="mt-3 text-lg text-on-ink-muted">{stat.caption}</p>
      </div>
    );
  }
  return (
    <div className="flex h-full flex-col rounded-lg border border-forest-line bg-forest-card p-6 transition-colors duration-500 hover:border-primary-soft/40">
      <p className="font-display text-[clamp(3rem,5vw,4rem)] leading-none text-on-ink">
        {stat.prefix}
        <CountUp value={stat.value} decimals={stat.decimals} />
        <span className="text-[0.5em]">{stat.suffix}</span>
      </p>
      <p className="mt-3 text-lg leading-snug text-on-ink">{stat.caption}</p>
      {stat.detail ? <p className="mt-1 text-base text-on-ink-muted">{stat.detail}</p> : null}
      <div className="mt-auto pt-4">
        <SourceNote source={stat.source} n={NOTE.unep} />
      </div>
    </div>
  );
}

/* ---------- chart 1: where produce is lost ---------- */

function LossChart() {
  const [ref, seen] = useInViewOnce<HTMLDivElement>();
  const paused = useMotionPaused();
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(...lossByStage.stages.map((s) => s.pct));

  return (
    <figure className="h-full rounded-lg border border-forest-line bg-forest-card p-6 md:p-8">
      <figcaption>
        <p className="font-display text-2xl text-on-ink">Where fruit and vegetables are lost</p>
        <p className="mt-1 text-base text-on-ink-muted">Share of what reaches each stage that is lost or thrown away. Regional estimate.</p>
      </figcaption>
      <div ref={ref} className="mt-6">
        <ol className="space-y-3">
          {lossByStage.stages.map((s, i) => {
            const on = hover === i;
            return (
              <li
                key={s.stage}
                tabIndex={0}
                onMouseEnter={() => setHover(i)}
                onMouseLeave={() => setHover(null)}
                onFocus={() => setHover(i)}
                onBlur={() => setHover(null)}
                className="grid cursor-default grid-cols-[1fr_3.25rem] items-center gap-x-3 gap-y-1 rounded-sm sm:grid-cols-[minmax(7.5rem,12rem)_1fr_3.25rem]"
              >
                <span className={`col-span-2 text-base leading-tight transition-colors sm:col-span-1 ${on ? "text-on-ink" : "text-on-ink-muted"}`}>{s.stage}</span>
                <span className="relative h-7 overflow-hidden rounded-sm bg-forest">
                  <span
                    className={`absolute inset-y-0 left-0 rounded-sm transition-[width,background-color] ease-out ${on ? "bg-alert" : "bg-alert/75"}`}
                    style={{
                      width: seen || paused ? `${(s.pct / max) * 100}%` : "0%",
                      transitionDuration: paused ? "0ms" : "1200ms",
                      transitionDelay: paused ? "0ms" : `${i * 120}ms`,
                    }}
                  />
                </span>
                <span className="text-right font-display text-xl tabular-nums text-on-ink">{s.pct}%</span>
              </li>
            );
          })}
        </ol>
        <p aria-live="polite" className="mt-4 min-h-12 text-base text-on-ink-muted">
          {hover !== null
            ? `FAO stage: ${lossByStage.stages[hover].fao}. About ${lossByStage.stages[hover].pct}% of the fruit and vegetables entering it is lost.`
            : "Hover or focus a stage to see FAO's definition."}
        </p>
      </div>
      <div className="mt-2 space-y-1.5 border-t border-forest-line pt-4">
        <SourceNote source={lossByStage.source} n={NOTE.fao} />
        <p className="text-sm text-on-ink-muted">
          Qatar-only breakdown: [STAT — source needed]. The national baseline study by Qatar University and the Ministry of Municipality is due to
          report it.
        </p>
      </div>
    </figure>
  );
}

/* ---------- chart 2: what if we rescued some of it? ---------- */

function RescueEstimate() {
  const [pct, setPct] = useState(20);
  const id = useId();
  const tonnes = Math.round((HOUSEHOLD_WASTE_T * pct) / 100);

  return (
    <figure className="flex w-full flex-col rounded-lg border border-forest-line bg-forest-card p-6 md:p-8">
      <figcaption className="flex flex-wrap items-baseline justify-between gap-2">
        <span className="font-display text-2xl text-on-ink">What if we rescued some of it?</span>
        <span className="rounded-sm border border-accent/60 px-2 py-0.5 text-xs font-semibold uppercase tracking-[0.12em] text-accent-soft">
          Estimate
        </span>
      </figcaption>

      <label htmlFor={id} className="mt-6 flex items-baseline justify-between text-lg text-on-ink">
        Share rescued
        <span className="font-display text-3xl tabular-nums">{pct}%</span>
      </label>
      <input
        id={id}
        type="range"
        min={5}
        max={50}
        step={5}
        value={pct}
        onChange={(e) => setPct(Number(e.target.value))}
        className="mt-3 h-2 w-full cursor-pointer accent-primary-soft"
        aria-valuetext={`${pct}%: about ${tonnes.toLocaleString("en-US")} tonnes a year`}
      />
      <div className="mt-1 flex justify-between text-sm text-on-ink-muted" aria-hidden="true">
        <span>5%</span>
        <span>50%</span>
      </div>

      <dl className="mt-6 grid grid-cols-2 gap-4">
        <div>
          <dt className="text-base text-on-ink-muted">Food saved</dt>
          <dd className="mt-1 font-display text-[clamp(2.25rem,4vw,3rem)] leading-none text-on-ink">
            <CountUp value={tonnes} duration={0.6} />
            <span className="mt-2 block font-sans text-base text-on-ink-muted">tonnes a year</span>
          </dd>
        </div>
        <div>
          <dt className="text-base text-on-ink-muted">Money saved</dt>
          <dd className="mt-2 font-display text-xl leading-tight text-on-ink-muted">[QAR — source needed]</dd>
        </div>
      </dl>

      <p className="mt-auto pt-6 text-sm leading-relaxed text-on-ink-muted">
        Formula: tonnes saved = {HOUSEHOLD_WASTE_T.toLocaleString("en-US")} t of household food waste a year<sup>{NOTE.unep}</sup> × share
        rescued. Households are used because they are the only sourced national total so far. Money saved needs a sourced value per tonne.
      </p>
    </figure>
  );
}

/* ---------- the demo, in one line ---------- */

function DemoLine() {
  const { state, dispatch } = useDemoStore();
  const placed = allMatches(state)
    .filter(isCommitted)
    .reduce((s, m) => s + m.kg, 0);
  const surplus = farms.reduce((s, f) => s + surplusOf(state, f.id), 0);
  const toDemo = () => {
    dispatch({ type: "stop" });
    dispatch({ type: "selectTab", tab: "today" });
    document.getElementById("demo")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  return (
    <p className="mt-10 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-forest-line pt-6 text-lg text-on-ink-muted">
      <span>
        In the demo:{" "}
        <span className="font-medium text-on-ink">
          {placed.toLocaleString("en-US")} of {surplus.toLocaleString("en-US")} kg
        </span>{" "}
        of surplus placed with kitchens and food banks.
      </span>
      <span className="rounded-sm border border-forest-line px-2 py-0.5 text-xs font-medium uppercase tracking-[0.1em]">{SAMPLE_LABEL}</span>
      <button
        type="button"
        onClick={toDemo}
        className="inline-flex min-h-10 items-center gap-1.5 rounded-sm font-medium text-primary-soft underline-offset-4 hover:text-on-ink hover:underline"
      >
        Try it <ArrowUp size={16} strokeWidth={1.5} aria-hidden="true" />
      </button>
    </p>
  );
}

export function NumbersSection() {
  return (
    <Section id="numbers" tone="forest" aria-labelledby="numbers-heading">
      <Reveal>
        <Eyebrow number="03" tone="onDark">
          By the numbers
        </Eyebrow>
        <Heading id="numbers-heading" tone="onDark" className="mt-5 max-w-[16ch]" text="Good food, wasted." emphasis="wasted." />
      </Reveal>

      <RevealGroup as="ul" className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {wasteStats.map((s) => (
          <RevealItem key={s.id} as="li">
            <StatTile stat={s} />
          </RevealItem>
        ))}
      </RevealGroup>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.25fr_1fr]">
        <Reveal>
          <LossChart />
        </Reveal>
        <Reveal delay={0.1} className="flex">
          <RescueEstimate />
        </Reveal>
      </div>

      <DemoLine />
    </Section>
  );
}
