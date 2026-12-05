"use client";

import { useId, useState } from "react";
import { ArrowUp, ArrowUpRight, Check, X } from "lucide-react";
import { CountUp, Eyebrow, Heading, Reveal, RevealGroup, RevealItem, Section, useMotionPaused } from "@/components/shell";
import { useInViewOnce } from "@/components/charts/useInViewOnce";
import { useDemoStore } from "@/components/demo/store";
import { savedKg } from "@/components/demo/state";
import { SAMPLE_LABEL, demoBatch } from "@/lib/mock-data";
import { RESCUE_BASE, cosmeticRejected, gradeCriteria, lossTrend, noPriceDiff, wasteStats, type Source, type Stat } from "@/lib/stats";

/** A small "Source ↗" link. Sources with no URL in the sources file show a visible placeholder. */
function SourceLink({ source }: { source: Source }) {
  if (!source.href) {
    return (
      <span title={source.label} className="text-sm text-ink-muted">
        [source link needed]
      </span>
    );
  }
  return (
    <a
      href={source.href}
      target="_blank"
      rel="noopener noreferrer"
      title={source.label}
      aria-label={`Source: ${source.label} (opens in a new tab)`}
      className="inline-flex items-center gap-0.5 text-sm font-medium text-primary underline-offset-4 hover:underline"
    >
      Source <ArrowUpRight size={14} strokeWidth={1.5} aria-hidden="true" />
    </a>
  );
}

const card = "rounded-lg border border-line bg-white/75 shadow-sm";

/* ---------- stat tiles ---------- */

function StatTile({ stat }: { stat: Stat }) {
  if (stat.value === null || !stat.source) {
    return (
      <div className="flex h-full flex-col rounded-lg border border-dashed border-ink-muted/40 p-6">
        <p className="font-display text-2xl leading-tight text-ink-muted">[STAT — source needed]</p>
        <p className="mt-3 text-lg text-ink-muted">{stat.caption}</p>
      </div>
    );
  }
  return (
    <div className={`flex h-full flex-col p-6 ${card}`}>
      <p className={`font-display text-[clamp(2.75rem,4.5vw,3.75rem)] leading-none ${stat.tone === "loss" ? "text-alert" : "text-ink"}`}>
        {stat.prefix ? <span className="text-[0.55em]">{stat.prefix}</span> : null}
        <CountUp value={stat.value} decimals={stat.decimals} />
        <span className="text-[0.55em]">{stat.suffix}</span>
      </p>
      <p className="mt-3 text-lg leading-snug text-ink">{stat.caption}</p>
      <div className="mt-auto pt-4">
        <SourceLink source={stat.source} />
      </div>
    </div>
  );
}

/* ---------- chart 1: crop loss, six years ---------- */

function LossTrend() {
  const [ref, seen] = useInViewOnce<HTMLDivElement>();
  const paused = useMotionPaused();
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(...lossTrend.years.map((y) => y.t));

  return (
    <figure className={`h-full p-6 md:p-8 ${card}`}>
      <figcaption className="font-display text-2xl text-ink">Crop lost each year, in tonnes</figcaption>
      <p className="mt-1 text-base text-ink-muted">Tomatoes, cucumbers and zucchini.</p>
      <div
        ref={ref}
        className="mt-6 flex h-56 items-end gap-2 sm:gap-3"
        role="img"
        aria-label={lossTrend.years.map((y) => `${y.year}: ${y.t.toLocaleString("en-US")} tonnes`).join(", ")}
      >
        {lossTrend.years.map((y, i) => (
          <div
            key={y.year}
            className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2"
            onMouseEnter={() => setHover(i)}
            onMouseLeave={() => setHover(null)}
          >
            <span className={`text-sm tabular-nums transition-colors sm:text-base ${hover === i ? "text-ink" : "text-ink-muted"}`}>
              {y.t.toLocaleString("en-US")}
            </span>
            <span
              className={`w-full rounded-t-sm transition-[height,background-color] ease-out ${hover === i ? "bg-alert" : "bg-alert/80"}`}
              style={{
                height: seen || paused ? `${(y.t / max) * 75}%` : "0%",
                transitionDuration: paused ? "0ms" : "1200ms",
                transitionDelay: paused ? "0ms" : `${i * 100}ms`,
              }}
            />
            <span className="text-sm tabular-nums text-ink-muted sm:text-base">{y.year}</span>
          </div>
        ))}
      </div>
      <div className="mt-4 border-t border-line pt-3">
        <SourceLink source={lossTrend.source} />
      </div>
    </figure>
  );
}

/* ---------- chart 2: what if we rescued some of it? ---------- */

function RescueEstimate() {
  const [pct, setPct] = useState(20);
  const id = useId();
  const tonnes = Math.round((RESCUE_BASE.tonnes * pct) / 100);
  const qarM = (RESCUE_BASE.qar * pct) / 100 / 1e6;

  return (
    <figure className={`flex w-full flex-col p-6 md:p-8 ${card}`}>
      <figcaption className="flex flex-wrap items-baseline justify-between gap-2">
        <span className="font-display text-2xl text-ink">What if we rescued some of it?</span>
        <span className="rounded-sm border border-accent px-2 py-0.5 text-xs font-semibold uppercase tracking-[0.12em] text-ink">Estimate</span>
      </figcaption>

      <label htmlFor={id} className="mt-6 flex items-baseline justify-between text-lg text-ink">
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
        className="mt-3 h-2 w-full cursor-pointer accent-primary"
        aria-valuetext={`${pct}%: about ${tonnes.toLocaleString("en-US")} tonnes and QAR ${qarM.toFixed(1)} million a year`}
      />
      <div className="mt-1 flex justify-between text-sm text-ink-muted" aria-hidden="true">
        <span>5%</span>
        <span>50%</span>
      </div>

      <dl className="mt-6 grid grid-cols-2 gap-4">
        <div>
          <dt className="text-base text-ink-muted">Crop saved</dt>
          <dd className="mt-1 font-display text-[clamp(2.25rem,4vw,3rem)] leading-none text-primary">
            <CountUp value={tonnes} duration={0.6} />
          </dd>
          <dd className="mt-1 text-base text-ink-muted">tonnes a year</dd>
        </div>
        <div>
          <dt className="text-base text-ink-muted">Value kept</dt>
          <dd className="mt-1 font-display text-[clamp(2.25rem,4vw,3rem)] leading-none text-primary">
            <span className="text-[0.55em]">QAR </span>
            <CountUp value={qarM} decimals={1} duration={0.6} />
            <span className="text-[0.55em]">m</span>
          </dd>
          <dd className="mt-1 text-base text-ink-muted">a year</dd>
        </div>
      </dl>

      <p className="mt-auto pt-6 text-sm leading-relaxed text-ink-muted">
        {RESCUE_BASE.tonnes.toLocaleString("en-US")} t lost in 2021 × share. QAR {(RESCUE_BASE.qar / 1e6).toFixed(1)}m lost a year × share.
      </p>
      <p className="mt-1 flex flex-wrap gap-3">
        <SourceLink source={RESCUE_BASE.tonnesSource} />
        <SourceLink source={RESCUE_BASE.qarSource} />
      </p>
    </figure>
  );
}

/* ---------- judged on looks ---------- */

function LooksCard() {
  return (
    <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr_1fr]">
      <div className={`p-6 md:p-8 ${card}`}>
        <p className="font-display text-2xl text-ink">Graded on looks, not on taste.</p>
        <div className="mt-5 grid grid-cols-2 gap-6">
          <ul className="space-y-2" aria-label="What the grade checks">
            {gradeCriteria.checked.map((c) => (
              <li key={c} className="flex items-center gap-2 text-lg text-ink">
                <Check size={18} strokeWidth={1.5} className="shrink-0 text-ink-muted" aria-hidden="true" />
                {c}
              </li>
            ))}
          </ul>
          <ul className="space-y-2" aria-label="What the grade ignores">
            {gradeCriteria.ignored.map((c) => (
              <li key={c} className="flex items-center gap-2 text-lg text-alert">
                <X size={18} strokeWidth={1.5} className="shrink-0" aria-hidden="true" />
                {c}
              </li>
            ))}
          </ul>
        </div>
        <div className="mt-4">
          <SourceLink source={gradeCriteria.source} />
        </div>
      </div>
      <StatTile stat={noPriceDiff} />
      <StatTile stat={cosmeticRejected} />
    </div>
  );
}

/* ---------- the demo, in one line ---------- */

function DemoLine() {
  const { state, dispatch } = useDemoStore();
  const toDemo = () => {
    dispatch({ type: "stop" });
    dispatch({ type: "selectTab", tab: "today" });
    document.getElementById("demo")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  return (
    <p className="mt-10 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-ink/15 pt-6 text-lg text-ink-muted">
      <span>
        In the demo:{" "}
        <span className="font-medium text-ink">
          {savedKg(state)} of {demoBatch.kg} kg
        </span>{" "}
        saved from waste.
      </span>
      <span className="rounded-sm border border-ink/20 px-2 py-0.5 text-xs font-medium uppercase tracking-[0.1em]">{SAMPLE_LABEL}</span>
      <button
        type="button"
        onClick={toDemo}
        className="inline-flex min-h-10 items-center gap-1.5 rounded-sm font-medium text-primary underline-offset-4 hover:underline"
      >
        Try it <ArrowUp size={16} strokeWidth={1.5} aria-hidden="true" />
      </button>
    </p>
  );
}

export function NumbersSection() {
  return (
    <Section id="numbers" tone="sage" aria-labelledby="numbers-heading">
      <Reveal>
        <Eyebrow number="03">By the numbers</Eyebrow>
        <Heading id="numbers-heading" className="mt-5 max-w-[16ch]" text="Good food, wasted." emphasis="wasted." />
      </Reveal>

      <RevealGroup as="ul" className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {wasteStats.map((s) => (
          <RevealItem key={s.id} as="li">
            <StatTile stat={s} />
          </RevealItem>
        ))}
      </RevealGroup>

      <Reveal className="mt-4">
        <LooksCard />
      </Reveal>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1.25fr_1fr]">
        <Reveal>
          <LossTrend />
        </Reveal>
        <Reveal delay={0.1} className="flex">
          <RescueEstimate />
        </Reveal>
      </div>

      <DemoLine />
    </Section>
  );
}
