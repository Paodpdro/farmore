"use client";

import { Chip } from "@/components/shell";
import { colors } from "@/lib/tokens";
import { cropLabel, farmById, sensorRanges, sensorSeriesFor, type SensorReading } from "@/lib/mock-data";
import { SENSOR_WINDOW, type DemoState } from "./state";

const METRICS = ["soilMoisture", "soilTempC", "humidity", "ec"] as const;
type Metric = (typeof METRICS)[number];

/** Fixed y-domain per metric so the line moves rather than the axis. */
const domainFor = (series: SensorReading[]) => Object.fromEntries(
  METRICS.map((k) => {
    const vals = series.map((r) => r[k]);
    const lo = Math.min(sensorRanges[k].min, ...vals);
    const hi = Math.max(sensorRanges[k].max, ...vals);
    const pad = (hi - lo) * 0.1;
    return [k, [lo - pad, hi + pad] as const];
  }),
) as Record<Metric, readonly [number, number]>;

const W = 200;
const H = 56;

function Spark({ metric, pts, out, domain }: { metric: Metric; pts: SensorReading[]; out: boolean; domain: Record<Metric, readonly [number, number]> }) {
  const [lo, hi] = domain[metric];
  const y = (v: number) => H - ((v - lo) / (hi - lo)) * H;
  const r = sensorRanges[metric];
  const d = pts
    .map((p, i) => `${i === 0 ? "M" : "L"}${((i / (SENSOR_WINDOW - 1)) * W).toFixed(1)},${y(p[metric]).toFixed(1)}`)
    .join(" ");
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="h-14 w-full" aria-hidden="true">
      <rect x={0} y={y(r.max)} width={W} height={y(r.min) - y(r.max)} fill={colors.primarySoft} opacity={0.8} />
      <path d={d} fill="none" stroke={out ? colors.alert : colors.primary} strokeWidth={2} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
    </svg>
  );
}

export function SensorsPanel({ state, motionPaused }: { state: DemoState; motionPaused: boolean }) {
  const t = state.sensorT;
  const farm = farmById(state.farmId);
  const series = sensorSeriesFor(state.farmId);
  const domain = domainFor(series);
  const pts = series.slice(Math.max(0, t - SENSOR_WINDOW + 1), t + 1);
  const now = pts[pts.length - 1];
  const offline = state.sensorStatus === "offline";

  return (
    <div id="demo-sensors-panel" className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-ink-muted">
          Sensor <span className="font-mono text-ink">{farm.sensorId}</span> · minute{" "}
          <span className="font-mono text-ink tabular-nums">{t}</span> of the last hour
        </p>
        <Chip tone={offline ? "shortage" : motionPaused ? "neutral" : "healthy"} dot>
          {offline ? "Sensor offline" : motionPaused ? "Stream paused" : "Streaming live"}
        </Chip>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {METRICS.map((k) => {
          const r = sensorRanges[k];
          const v = now[k];
          const low = v < r.min;
          const high = v > r.max;
          const out = low || high;
          return (
            <div key={k} className="rounded-md border border-line bg-white p-3">
              <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-ink-muted">{r.label}</p>
              <p className={`mt-1 font-mono text-2xl tabular-nums ${out ? "text-alert" : "text-ink"}`}>
                {v}
                <span className="ml-1 text-sm text-ink-muted">{r.unit}</span>
              </p>
              <div className="my-2">
                <Spark metric={k} pts={pts} out={out} domain={domain} />
              </div>
              <p className={`text-xs ${out ? "font-medium text-alert" : "text-primary-deep"}`}>
                {out ? (low ? "Below range" : "Above range") : "In range"}
                <span className="text-ink-muted">
                  {" "}· healthy <span className="font-mono">{r.min}–{r.max}</span> {r.unit}
                </span>
              </p>
            </div>
          );
        })}
      </div>
      <p className="text-xs text-ink-muted">
        Green band = healthy range for {cropLabel[farm.crop].plural}. Simulated readings.
      </p>
    </div>
  );
}
