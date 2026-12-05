"use client";

import type { Dispatch } from "react";
import { ArrowLeft } from "lucide-react";
import { brand, colors } from "@/lib/tokens";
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
      <path d={d} fill="none" stroke={brand.fieldGreen} strokeWidth={2} strokeLinejoin="round" />
    </svg>
  );
}

/** Raw module readings, for whoever wants them. */
export function DetailsView({ state, dispatch }: { state: DemoState; dispatch: Dispatch<DemoReducerAction> }) {
  const farm = farmById(state.farmId);
  const all = sensorSeriesFor(state.farmId);
  const t = Math.min(all.length - 1, state.sensorT);
  const r = all[t];
  const recent = all.slice(Math.max(0, t - SENSOR_WINDOW + 1), t + 1);
  const offline = state.sensorStatus === "offline";

  return (
    /* phones: one column · desktop: readings, chart and forecast side by side */
    <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr_0.8fr] lg:items-start">
      <button
        type="button"
        onClick={() => dispatch({ type: "selectTab", tab: "today" })}
        className="inline-flex min-h-12 items-center gap-1.5 justify-self-start rounded-sm text-lg font-medium text-brand-text underline-offset-4 hover:underline lg:hidden"
      >
        <ArrowLeft size={18} strokeWidth={1.5} aria-hidden="true" /> Back to today
      </button>

      <section aria-labelledby="demo-readings" className="rounded-lg border border-line bg-surface-100 p-5 shadow-[var(--shadow-1)] lg:p-4">
        <h3 id="demo-readings" className="text-sm font-medium text-ink-secondary">
          Module {farm.sensorId}
        </h3>
        {offline ? (
          <p className="mt-3 text-lg text-ink-secondary">No readings yet. The module is offline.</p>
        ) : (
          <dl className="mt-3 divide-y divide-line">
            {ORDER.map((k) => {
              const range = sensorRanges[k];
              const v = r[k];
              const ok = v >= range.min && v <= range.max;
              return (
                <div key={k} className="flex items-baseline justify-between gap-3 py-2.5 lg:py-1.5">
                  <dt className="text-lg text-ink">{range.label}</dt>
                  <dd className="text-right">
                    <span className={`font-mono text-lg ${ok ? "text-ink" : "text-alert"}`}>
                      {v}
                      {range.unit === "%" ? "%" : ` ${range.unit}`}
                    </span>
                    <span className="block text-sm text-ink-secondary lg:ml-2 lg:inline">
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
        <section aria-labelledby="demo-moisture" className="rounded-lg border border-line bg-surface-100 p-5 shadow-[var(--shadow-1)] lg:p-4">
          <h3 id="demo-moisture" className="text-sm font-medium text-ink-secondary">
            Soil moisture, last {recent.length} min
          </h3>
          <MoistureLine series={recent} />
          <p className="mt-1 text-base text-ink-secondary">Dashed line: the lowest healthy level.</p>
        </section>
      ) : null}

      <section className="rounded-lg border border-line bg-surface-100 p-5 shadow-[var(--shadow-1)] lg:p-4">
        <h3 className="text-sm font-medium text-ink-secondary">Forecast model</h3>
        <p className="mt-2 text-lg text-ink">
          {Math.round(state.forecast.confidence * 100)}% confidence · harvest in {state.forecast.harvestInDays} days
        </p>
      </section>
    </div>
  );
}
