"use client";

import { useId, useState } from "react";
import { Section, Kicker, Heading, Card, Reveal, StatTile, StatusChip } from "@/components/shell";
import { Segmented } from "./Segmented";
import { Timeline } from "./Timeline";
import {
  FOOD_BANK_SHARE,
  HUB_T_PER_YEAR,
  KG_PER_MEAL,
  LOSS_BASELINE,
  PROCESSING_DISCOUNT,
  estimate,
  type CropMix,
} from "./impactModel";

const fmt = (n: number) => Math.round(n).toLocaleString("en-US");

const cropOptions: { value: CropMix; label: string }[] = [
  { value: "mixed", label: "Mixed" },
  { value: "tomato", label: "Tomato" },
  { value: "cucumber", label: "Cucumber" },
  { value: "zucchini", label: "Zucchini" },
];
const weekOptions = [
  { value: "4", label: "4 weeks" },
  { value: "12", label: "12 weeks" },
  { value: "26", label: "26 weeks" },
  { value: "52", label: "52 weeks" },
];

const pilot = [
  { when: "21–24 Jan 2027", title: "Round 2", detail: "One Al Khor hub, 30 farms, 5 anchor buyers" },
  { when: "Mar 2027", title: "Validation", detail: "Real batches through the hub", tbc: true },
  { when: "2027", title: "1,500 t routed", detail: "2 hubs, 30 farms (estimate)" },
];

/* ---------- Cumulative chart (SVG) ---------- */

function CumulativeChart({ series, weeks }: { series: { week: number; routed: number; rescued: number }[]; weeks: number }) {
  const W = 560;
  const H = 220;
  const m = { l: 56, r: 12, t: 12, b: 28 };
  const maxRaw = series[series.length - 1].routed || 1;
  const step = Math.pow(10, Math.floor(Math.log10(maxRaw)));
  const maxY = Math.ceil(maxRaw / step) * step;
  const x = (w: number) => m.l + (w / weeks) * (W - m.l - m.r);
  const y = (v: number) => H - m.b - (v / maxY) * (H - m.t - m.b);
  const path = (key: "routed" | "rescued") => series.map((p, i) => `${i ? "L" : "M"}${x(p.week).toFixed(1)} ${y(p[key]).toFixed(1)}`).join(" ");
  const yTicks = [0, 0.5, 1].map((t) => t * maxY);
  const xTicks = [0, Math.round(weeks / 2), weeks];
  const last = series[series.length - 1];

  return (
    <figure className="m-0">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="h-auto w-full"
        role="img"
        aria-label={`Cumulative kilograms over ${weeks} weeks. Estimate: ${fmt(last.routed)} kg routed, ${fmt(last.rescued)} kg rescued from loss.`}
      >
        {yTicks.map((t) => (
          <g key={t}>
            <line x1={m.l} x2={W - m.r} y1={y(t)} y2={y(t)} stroke="var(--line)" strokeWidth={1} />
            <text x={m.l - 8} y={y(t) + 4} textAnchor="end" fontSize={11} className="font-mono" fill="var(--ink-muted)">
              {fmt(t)}
            </text>
          </g>
        ))}
        {xTicks.map((t) => (
          <text key={t} x={x(t)} y={H - 8} textAnchor={t === 0 ? "start" : t === weeks ? "end" : "middle"} fontSize={11} className="font-mono" fill="var(--ink-muted)">
            {t === 0 ? "Week 0" : `Week ${t}`}
          </text>
        ))}
        <path d={path("routed")} fill="none" stroke="var(--line-strong)" strokeWidth={2} strokeLinecap="round" />
        <path d={path("rescued")} fill="none" stroke="var(--brand-text)" strokeWidth={2.5} strokeLinecap="round" />
      </svg>
      <figcaption className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-ink-secondary">
        <span className="inline-flex items-center gap-2">
          <span aria-hidden="true" className="h-0.5 w-4 bg-brand-text" /> Rescued from loss, kg
        </span>
        <span className="inline-flex items-center gap-2">
          <span aria-hidden="true" className="h-0.5 w-4 bg-line-strong" /> Routed through the hub, kg
        </span>
      </figcaption>
    </figure>
  );
}

/* ---------- Section ---------- */

export function ImpactSection() {
  const farmsId = useId();
  const shareId = useId();
  const [farms, setFarms] = useState(30);
  const [crop, setCrop] = useState<CropMix>("mixed");
  const [weeks, setWeeks] = useState(52);
  const [share, setShare] = useState(30);

  const r = estimate({ farms, crop, weeks, processingShare: share / 100 });

  return (
    <Section id="impact" tone="base" aria-labelledby="impact-heading">
      <Reveal>
        <Kicker>Impact</Kicker>
      </Reveal>
      <Reveal delay={0.05} className="mt-3">
        <Heading id="impact-heading" size="display" text="What one hub could rescue" className="max-w-[20ch]" />
      </Reveal>

      <div className="mt-12 grid gap-6 lg:grid-cols-[minmax(0,360px)_1fr] lg:gap-8">
        {/* Controls */}
        <Reveal>
          <Card className="grid gap-6">
            <div>
              <label htmlFor={farmsId} className="flex items-baseline justify-between text-sm font-medium text-ink">
                Farms on the hub
                <span className="font-mono text-ink-secondary tabular-nums">{farms}</span>
              </label>
              <input
                id={farmsId}
                type="range"
                min={10}
                max={30}
                step={1}
                value={farms}
                onChange={(e) => setFarms(Number(e.target.value))}
                aria-valuetext={`${farms} farms`}
                className="mt-3 w-full accent-[var(--field-green)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--focus)]"
              />
              <div className="fm-meta mt-1 flex justify-between">
                <span>10</span>
                <span>30</span>
              </div>
            </div>

            <div>
              <p className="mb-2 text-sm font-medium text-ink">Crop</p>
              <Segmented label="Crop" options={cropOptions} value={crop} onChange={setCrop} />
            </div>

            <div>
              <p className="mb-2 text-sm font-medium text-ink">Period</p>
              <Segmented
                label="Weeks"
                options={weekOptions}
                value={String(weeks)}
                onChange={(v) => setWeeks(Number(v))}
              />
            </div>

            <div>
              <label htmlFor={shareId} className="flex items-baseline justify-between text-sm font-medium text-ink">
                Routed to Processing grade
                <span className="font-mono text-ink-secondary tabular-nums">{share}%</span>
              </label>
              <input
                id={shareId}
                type="range"
                min={10}
                max={50}
                step={5}
                value={share}
                onChange={(e) => setShare(Number(e.target.value))}
                aria-valuetext={`${share} percent of routed volume`}
                className="mt-3 w-full accent-[var(--field-green)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--focus)]"
              />
              <p className="fm-caption mt-1">Your assumption, not a measured figure</p>
            </div>
          </Card>
        </Reveal>

        {/* Outputs */}
        <Reveal delay={0.05}>
          <div className="grid gap-6" aria-live="polite">
            <div className="flex items-center gap-3">
              <StatusChip status="plain">Estimate</StatusChip>
              <p className="fm-caption">
                {farms} farms, {cropOptions.find((c) => c.value === crop)?.label.toLowerCase()}, {weeks} weeks
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              <Card tone="well" className="sm:col-span-2 xl:col-span-1">
                <StatTile keyFigure label="Rescued from loss" value={fmt(r.rescued)} unit="kg" note="Estimate, 18% loss baseline (MoM, 2023)" />
              </Card>
              <Card tone="well">
                <StatTile label="Routed to Processing" value={fmt(r.processing)} unit="kg" note="Estimate, instead of auction or the bin" />
              </Card>
              <Card tone="well">
                <StatTile label="More for farmers" value={fmt(r.farmerQar)} unit="QAR" note="Estimate, on rescued produce sold" />
              </Card>
              <Card tone="well">
                <StatTile label="Meals for food banks" value={fmt(r.meals)} note={`Estimate, ${KG_PER_MEAL} kg a meal`} />
              </Card>
            </div>

            <Card>
              <CumulativeChart series={r.series} weeks={weeks} />
            </Card>

            <details className="group rounded-lg border border-line bg-surface-100 px-5 py-4">
              <summary className="cursor-pointer text-[15px] font-medium text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--focus)]">
                How we estimate this
              </summary>
              <ul className="mt-3 grid list-none gap-2 p-0 text-sm leading-5 text-ink-secondary">
                <li>One hub routes about {HUB_T_PER_YEAR} t a year at 30 farms (estimate), so each farm routes 25 t; the farm slider scales it.</li>
                <li>Crop scales volume by its share of MoM&rsquo;s QAR loss value, against the three-crop average (MoM, 2023).</li>
                <li>Rescued = routed volume × {LOSS_BASELINE * 100}% loss baseline (MoM, 2023): what it would lose without matching.</li>
                <li>Price QAR 2,000 a tonne (estimate); Processing grade {PROCESSING_DISCOUNT * 100}% below Grade 1.</li>
                <li>
                  Food banks receive {FOOD_BANK_SHARE * 100}% of rescued produce (illustrative); farmers are paid for the rest.
                </li>
                <li>{KG_PER_MEAL} kg of produce a meal (estimate). The Processing share is your own input.</li>
              </ul>
            </details>
          </div>
        </Reveal>
      </div>

      <Reveal className="mt-16">
        <Heading as="h3" size="h2" text="From Round 2 to the pilot" />
        <div className="mt-6">
          <Timeline items={pilot} label="Pilot timeline" />
        </div>
        <p className="fm-meta mt-4">Targets: Round 2 starts with 1 Al Khor hub, 30 farms and 5 anchor buyers; 2 hubs and 1,500 t routed in 2027 (estimate)</p>
      </Reveal>
    </Section>
  );
}
