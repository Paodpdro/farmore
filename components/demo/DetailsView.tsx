"use client";

import type { Dispatch } from "react";
import { ArrowLeft } from "lucide-react";
import { colors } from "@/lib/tokens";
import { farmById, sensorRanges, sensorSeriesFor, type SensorReading } from "@/lib/mock-data";
import { SENSOR_WINDOW, type DemoReducerAction, type DemoState } from "./state";

type Key = keyof typeof sensorRanges;
const ORDER: Key[] = ["soilMoisture", "soilTempC", "airTempC", "humidity", "ec"];

/** Soil moisture over the last 20 minutes: the one chart on this screen. */
function MoistureLine({ series }: { series: SensorReading[] }) {
  const W = 320;
  const H = 72;
  const vals = series.map((r) => r.soilMoisture);
  const lo = Math.min(...vals, sensorRanges.soilMoisture.min) - 1;
  const hi = Math.max(...vals) + 1;
  const x = (i: number) => (i / Math.max(1, vals.length - 1)) * W;
  const y = (v: number) => H - ((v - lo) / (hi - lo)) * H;
  const d = vals.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(" ");
  const minY = y(sensorRanges.soilMoisture.min);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="mt-3 h-20 w-full" role="img" aria-label={`Soil moisture, last ${vals.length} minutes: from ${vals[0]}% to ${vals.at(-1)}%.`}>
      <line x1={0} x2={W} y1={minY} y2={minY} stroke={colors.line} strokeDasharray="4 4" />
      <path d={d} fill="none" stroke={colors.primary} strokeWidth={2} strokeLinejoin="round" />
    </svg>
  );
}

/** Raw sensor values, for whoever wants them. */
export function DetailsView({ state, dispatch }: { state: DemoState; dispatch: Dispatch<DemoReducerAction> }) {
  const farm = farmById(state.farmId);
  const all = sensorSeriesFor(state.farmId);
  const t = Math.min(all.length - 1, state.sensorT);
  const r = all[t];
  const recent = all.slice(Math.max(0, t - SENSOR_WINDOW + 1), t + 1);
  const offline = state.sensorStatus === "offline";

  return (
    <div className="space-y-4">
      <button
        type="button"
        onClick={() => dispatch({ type: "selectTab", tab: "today" })}
        className="inline-flex min-h-12 items-center gap-1.5 rounded-sm text-lg font-medium text-primary underline-offset-4 hover:underline"
      >
        <ArrowLeft size={18} strokeWidth={1.5} aria-hidden="true" /> Back to today
      </button>

      <section aria-labelledby="demo-readings" className="rounded-lg border border-line bg-white p-5 shadow-sm">
        <h3 id="demo-readings" className="text-sm font-medium uppercase tracking-[0.12em] text-ink-muted">
          Sensor {farm.sensorId}
        </h3>
        {offline ? (
          <p className="mt-3 text-lg text-ink-muted">No readings yet. The sensor is offline.</p>
        ) : (
          <dl className="mt-3 divide-y divide-line">
            {ORDER.map((k) => {
              const range = sensorRanges[k];
              const v = r[k];
              const ok = v >= range.min && v <= range.max;
              return (
                <div key={k} className="flex items-baseline justify-between gap-3 py-2.5">
                  <dt className="text-lg text-ink">{range.label}</dt>
                  <dd className="text-right">
                    <span className={`font-mono text-lg ${ok ? "text-ink" : "text-alert"}`}>
                      {v}
                      {range.unit === "%" ? "%" : ` ${range.unit}`}
                    </span>
                    <span className="block text-sm text-ink-muted">
                      normal {range.min}–{range.max}
                    </span>
                  </dd>
                </div>
              );
            })}
          </dl>
        )}
      </section>

      {!offline ? (
        <section aria-labelledby="demo-moisture" className="rounded-lg border border-line bg-white p-5 shadow-sm">
          <h3 id="demo-moisture" className="text-sm font-medium uppercase tracking-[0.12em] text-ink-muted">
            Soil moisture, last {recent.length} min
          </h3>
          <MoistureLine series={recent} />
          <p className="mt-1 text-base text-ink-muted">Dashed line: the lowest healthy level.</p>
        </section>
      ) : null}

      <section className="rounded-lg border border-line bg-white p-5 shadow-sm">
        <h3 className="text-sm font-medium uppercase tracking-[0.12em] text-ink-muted">Forecast model</h3>
        <p className="mt-2 text-lg text-ink">
          {Math.round(state.forecast.confidence * 100)}% confidence · harvest in {state.forecast.harvestInDays} days
        </p>
      </section>
    </div>
  );
}
