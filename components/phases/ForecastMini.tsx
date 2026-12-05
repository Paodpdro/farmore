"use client";

import { useId, useRef } from "react";
import { motion, useInView } from "framer-motion";
import { heroFarm, heroForecast, heroForecastCurve, cropLabel } from "@/lib/mock-data";
import { useMotionPaused } from "@/components/shell";
import { motion as tokens } from "@/lib/tokens";

const W = 560;
const H = 200;
const M = { l: 44, r: 12, t: 10, b: 26 };
const DAYS = heroForecastCurve.length - 1;
const Y_MAX = 1400;

const x = (day: number) => M.l + (day / DAYS) * (W - M.l - M.r);
const y = (kg: number) => H - M.b - (kg / Y_MAX) * (H - M.t - M.b);

const pts = (pick: (p: (typeof heroForecastCurve)[number]) => number) =>
  heroForecastCurve.map((p) => `${x(p.day).toFixed(1)} ${y(pick(p)).toFixed(1)}`);

const predicted = "M" + pts((p) => p.predictedKg).join("L");
const committed = "M" + pts((p) => p.committedKg).join("L");
const band =
  "M" + pts((p) => p.highKg).join("L") + "L" + [...heroForecastCurve].reverse().map((p) => `${x(p.day).toFixed(1)} ${y(p.lowKg).toFixed(1)}`).join("L") + "Z";

const yTicks = [0, 500, 1000];
const xTicks = [0, 7, 14, 21];
const last = heroForecastCurve[DAYS];
const crop = cropLabel[heroForecast.crop].plural;

/** What monitoring yields: cumulative yield with a confidence band, against orders already committed. */
export function ForecastMini() {
  const paused = useMotionPaused();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const clipId = useId().replace(/:/g, "");

  return (
    <figure ref={ref} className="m-0 grid items-center gap-6 lg:grid-cols-[minmax(0,560px)_minmax(0,1fr)] lg:gap-12" data-testid="forecast-mini">
      <div>
      <p className="text-sm font-medium leading-5 text-ink-secondary">Forecast for one greenhouse row</p>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`Sample forecast over ${DAYS} days: predicted harvest rises to about ${last.predictedKg.toLocaleString("en-US")} kilograms with a confidence band, above the ${last.committedKg} kilograms already ordered.`}
        className="mt-2 h-auto w-full"
      >
        <defs>
          <clipPath id={clipId}>
            {paused ? (
              <rect x={0} y={0} width={W} height={H} />
            ) : (
              <motion.rect
                x={0}
                y={0}
                height={H}
                initial={{ width: 0 }}
                animate={{ width: inView ? W : 0 }}
                transition={{ duration: 0.8, ease: tokens.ease }}
              />
            )}
          </clipPath>
        </defs>
        {yTicks.map((t) => (
          <g key={t}>
            <line x1={M.l} x2={W - M.r} y1={y(t)} y2={y(t)} stroke="var(--line)" strokeWidth={1} />
            <text x={M.l - 8} y={y(t) + 4} textAnchor="end" className="fill-ink-muted font-mono" fontSize={11}>
              {t.toLocaleString("en-US")}
            </text>
          </g>
        ))}
        {xTicks.map((t) => (
          <text key={t} x={x(t)} y={H - 6} textAnchor="middle" className="fill-ink-muted font-mono" fontSize={11}>
            {t}
          </text>
        ))}
        <text x={M.l - 8} y={M.t - 1} textAnchor="end" className="fill-ink-muted font-mono" fontSize={11}>
          kg
        </text>
        <text x={M.l - 8} y={H - 6} textAnchor="end" className="fill-ink-muted font-mono" fontSize={11}>
          days
        </text>
        <g clipPath={`url(#${clipId})`}>
          <path d={band} fill="var(--field-green)" fillOpacity={0.12} />
          <path d={committed} fill="none" stroke="var(--ink-muted)" strokeWidth={1.5} strokeDasharray="4 4" />
          <path d={predicted} fill="none" stroke="var(--field-green)" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
          <circle cx={x(DAYS)} cy={y(last.predictedKg)} r={4} fill="var(--field-green)" />
        </g>
      </svg>
      <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-[13px] leading-5 text-ink-muted" aria-label="Chart key">
        <li className="flex items-center gap-2">
          <span aria-hidden="true" className="h-0.5 w-4 bg-action" /> Predicted, with range
        </li>
        <li className="flex items-center gap-2">
          <span aria-hidden="true" className="h-0 w-4 border-t-[1.5px] border-dashed border-ink-muted" /> Already ordered
        </li>
      </ul>
      </div>
      <figcaption>
        <p className="text-sm font-medium leading-5 text-ink-secondary">Predicted surplus</p>
        <p className="mt-2 font-mono text-[32px] font-medium leading-9 text-brand-text" data-testid="forecast-line">
          {heroForecast.surplusKg} kg
        </p>
        <p className="mt-1 text-base leading-6 text-ink">
          {crop} · <span className="font-mono text-sm font-medium">{heroForecast.harvestInDays} days</span> to harvest
        </p>
        <p className="fm-meta mt-3">Sample data · {heroFarm.name}</p>
      </figcaption>
    </figure>
  );
}
