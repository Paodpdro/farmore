"use client";

import { useId, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { colors, semantic, motion as motionTokens } from "@/lib/tokens";
import { heroForecastCurve, SURPLUS_START_DAY } from "@/lib/mock-data";
import { Button, useMotionPaused } from "@/components/shell";

const W = 440;
const H = 220;
const PAD = 8;
const DAYS = heroForecastCurve.length - 1;
const Y_MAX = Math.max(...heroForecastCurve.map((p) => p.highKg)) * 1.05;

const x = (day: number) => PAD + (day / DAYS) * (W - PAD * 2);
const y = (kg: number) => H - PAD - (kg / Y_MAX) * (H - PAD * 2);

const line = (pick: (p: (typeof heroForecastCurve)[number]) => number, pts = heroForecastCurve) =>
  pts.map((p, i) => `${i === 0 ? "M" : "L"}${x(p.day).toFixed(1)} ${y(pick(p)).toFixed(1)}`).join(" ");

const surplusPts = heroForecastCurve.filter((p) => p.day >= SURPLUS_START_DAY);

const bandPath =
  line((p) => p.highKg) +
  " " +
  [...heroForecastCurve]
    .reverse()
    .map((p) => `L${x(p.day).toFixed(1)} ${y(p.lowKg).toFixed(1)}`)
    .join(" ") +
  " Z";

const surplusPath =
  line((p) => p.predictedKg, surplusPts) +
  " " +
  [...surplusPts]
    .reverse()
    .map((p) => `L${x(p.day).toFixed(1)} ${y(p.committedKg).toFixed(1)}`)
    .join(" ") +
  " Z";

const predictedPath = line((p) => p.predictedKg);
const committedPath = line((p) => p.committedKg);

export function ForecastMini() {
  const paused = useMotionPaused();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const [run, setRun] = useState(0);
  const clipId = useId().replace(/:/g, "");
  const animate = !paused;

  return (
    <div ref={ref}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label="Mini forecast chart over 21 days: predicted yield with a confidence band rises above the committed orders line, leaving a surplus area."
        className="h-auto w-full"
      >
        <defs>
          <clipPath id={clipId}>
            {animate ? (
              <motion.rect
                key={run}
                x={0}
                y={0}
                height={H}
                initial={{ width: 0 }}
                animate={{ width: inView ? W : 0 }}
                transition={{ duration: 1.8, ease: motionTokens.ease }}
              />
            ) : (
              <rect x={0} y={0} width={W} height={H} />
            )}
          </clipPath>
        </defs>
        <line x1={PAD} y1={H - PAD} x2={W - PAD} y2={H - PAD} stroke={colors.line} strokeWidth={1} />
        <g clipPath={`url(#${clipId})`}>
          <path d={bandPath} fill={semantic.flow} fillOpacity={0.14} />
          <path d={surplusPath} fill={semantic.surplus} fillOpacity={0.55} />
          <path d={committedPath} fill="none" stroke={colors.ink} strokeWidth={1.75} strokeDasharray="5 4" />
          <path d={predictedPath} fill="none" stroke={semantic.flow} strokeWidth={2.5} strokeLinecap="round" />
        </g>
      </svg>
      <div className="mt-2 flex items-center justify-between gap-3">
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-muted" aria-label="Chart key">
          <li className="flex items-center gap-1.5">
            <span aria-hidden="true" className="h-0.5 w-4 bg-primary" /> Predicted
          </li>
          <li className="flex items-center gap-1.5">
            <span aria-hidden="true" className="h-0 w-4 border-t-2 border-dashed border-ink" /> Committed
          </li>
          <li className="flex items-center gap-1.5">
            <span aria-hidden="true" className="size-2.5 rounded-sm bg-accent/60" /> Surplus
          </li>
        </ul>
        {animate ? (
          <Button variant="ghost" size="sm" onClick={() => setRun((r) => r + 1)} aria-label="Replay the forecast chart animation">
            Replay
          </Button>
        ) : null}
      </div>
    </div>
  );
}
