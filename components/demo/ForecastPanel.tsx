"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { colors, semantic } from "@/lib/tokens";
import { cropLabel, forecastByFarm, forecastCurveFor, surplusStartDayFor } from "@/lib/mock-data";
import { surplusBreakdown, type DemoState } from "./state";

const H = 290;
const M = { l: 46, r: 14, t: 34, b: 28 };

function useWidth() {
  const ref = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(640);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(280, Math.round(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, w] as const;
}

export function ForecastPanel({ state }: { state: DemoState }) {
  const [ref, w] = useWidth();
  const curve = forecastCurveFor(state.farmId);
  const DAYS = curve.length - 1;
  const SURPLUS_START_DAY = surplusStartDayFor(state.farmId);
  const COMMITTED_KG = curve[DAYS].committedKg;
  const step = curve[DAYS].highKg > 1200 ? 200 : 100;
  const Y_MAX = Math.ceil((Math.max(...curve.map((p) => p.highKg)) * 1.05) / step) * step;
  const f = state.forecast.predictedKg / forecastByFarm(state.farmId).predictedKg;
  const pts = curve.map((p) => ({
    day: p.day,
    pred: p.predictedKg * f,
    low: p.lowKg * f,
    high: p.highKg * f,
    com: p.committedKg,
  }));
  const x = (d: number) => M.l + (d / DAYS) * (w - M.l - M.r);
  const y = (v: number) => M.t + (1 - v / Y_MAX) * (H - M.t - M.b);
  const line = (key: "pred" | "com") => pts.map((p, i) => `${i ? "L" : "M"}${x(p.day).toFixed(1)},${y(p[key]).toFixed(1)}`).join(" ");
  const band =
    pts.map((p, i) => `${i ? "L" : "M"}${x(p.day).toFixed(1)},${y(p.high).toFixed(1)}`).join(" ") +
    " " +
    [...pts].reverse().map((p) => `L${x(p.day).toFixed(1)},${y(p.low).toFixed(1)}`).join(" ") +
    " Z";
  const tail = pts.filter((p) => p.day >= SURPLUS_START_DAY);
  const gap =
    tail.map((p, i) => `${i ? "L" : "M"}${x(p.day).toFixed(1)},${y(Math.max(p.pred, p.com)).toFixed(1)}`).join(" ") +
    " " +
    [...tail].reverse().map((p) => `L${x(p.day).toFixed(1)},${y(p.com).toFixed(1)}`).join(" ") +
    " Z";
  const mx = x(SURPLUS_START_DAY);
  const b = surplusBreakdown(state);
  const kg = (n: number) => n.toLocaleString("en-US");

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-1">
        <p className="text-sm text-ink-muted">
          Cumulative harvestable <span className="font-medium text-ink">{cropLabel[state.forecast.crop].plural}</span>, next {DAYS} days
        </p>
        <p className="text-sm text-ink">
          <span className="font-display text-2xl tabular-nums">{kg(state.forecast.predictedKg)} kg</span>{" "}
          <span className="text-ink-muted">
            predicted · {Math.round(state.forecast.confidence * 100)}% confidence ·{" "}
            {state.surplusDetected ? `${kg(b.total)} kg surplus` : "surplus not yet flagged"}
          </span>
        </p>
      </div>

      <div id="demo-forecast-chart" ref={ref} className="w-full rounded-md border border-line bg-white">
        <svg
          width={w}
          height={H}
          viewBox={`0 0 ${w} ${H}`}
          role="img"
          aria-label={`Forecast chart: predicted ${state.forecast.predictedKg} kg against ${COMMITTED_KG} kg already committed. Surplus begins on day ${SURPLUS_START_DAY}.`}
          className="block"
        >
          {[0, 400, 800, 1200].map((v) => (
            <g key={v}>
              <line x1={M.l} x2={w - M.r} y1={y(v)} y2={y(v)} stroke={colors.line} strokeWidth={1} />
              <text x={M.l - 8} y={y(v) + 4} textAnchor="end" fontSize={11} fill={colors.inkMuted}>
                {v}
              </text>
            </g>
          ))}
          {[0, 5, 10, 15, 20].map((d) => (
            <text key={d} x={x(d)} y={H - 8} textAnchor="middle" fontSize={11} fill={colors.inkMuted}>
              {d === 0 ? "Today" : `Day ${d}`}
            </text>
          ))}
          <motion.g key={state.forecast.predictedKg} initial={{ opacity: 0.25 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }}>
            <path d={band} fill={semantic.healthySoft} opacity={0.85} />
            <path d={gap} fill={semantic.surplus} opacity={0.4} />
            <path d={line("pred")} fill="none" stroke={semantic.flow} strokeWidth={2.5} strokeLinejoin="round" />
          </motion.g>
          <path d={line("com")} fill="none" stroke={colors.ink} strokeWidth={2} strokeDasharray="6 5" />
          <g id="demo-forecast-surplus">
            <rect x={mx - 40} y={4} width={80} height={H - M.b - 4} fill="transparent" />
            <line x1={mx} x2={mx} y1={M.t - 6} y2={H - M.b} stroke={semantic.surplus} strokeWidth={2} />
            <rect x={mx - 48} y={6} width={96} height={20} rx={10} fill={colors.ink} />
            <text x={mx} y={20} textAnchor="middle" fontSize={11} fontWeight={600} fill={colors.onInk}>
              Surplus begins
            </text>
          </g>
        </svg>
      </div>

      <ul className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-ink-muted">
        <li className="flex items-center gap-1.5"><span aria-hidden="true" className="h-2.5 w-4 rounded-sm bg-primary-soft" />Confidence range</li>
        <li className="flex items-center gap-1.5"><span aria-hidden="true" className="h-0.5 w-4 bg-primary" />Predicted</li>
        <li className="flex items-center gap-1.5"><span aria-hidden="true" className="w-4 border-t-2 border-dashed border-ink" />Committed orders ({kg(COMMITTED_KG)} kg)</li>
        <li className="flex items-center gap-1.5"><span aria-hidden="true" className="h-2.5 w-4 rounded-sm bg-accent/40" />Surplus</li>
      </ul>
    </div>
  );
}
