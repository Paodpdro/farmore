"use client";

import { useMemo, useState } from "react";
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { HERO_CONTRACTED_KG } from "@/lib/mock-data";
import { brand, light } from "@/lib/tokens";
import {
  ETHYLENE_FLAG_PPM,
  METRICS,
  NODES,
  TOTAL_TICKS,
  clockAt,
  fmt,
  forecastAt,
  forecastSeries,
  metricSeries,
  type MetricKey,
} from "./sim";
import type { DemoState } from "./state";

type View = "forecast" | MetricKey;

const AXIS = { fill: light.inkMuted, fontFamily: "var(--font-mono)", fontSize: 12 } as const;
const X_TICKS = [0, 60, 120, 180, 240, 300, 360];
/** Hero node in field green, the rest in neutral steps, told apart by dash too. */
const NODE_STYLE = [
  { stroke: brand.fieldGreen, width: 2.25, dash: undefined },
  { stroke: light.inkMuted, width: 1.5, dash: undefined },
  { stroke: light.lineStrong, width: 1.5, dash: "5 3" },
  { stroke: light.inkSecondary, width: 1.5, dash: "1 3" },
] as const;

type TipProps = { active?: boolean; label?: number | string; payload?: { dataKey?: string | number; value?: number | null; name?: string }[] };

function Tip({ active, label, payload, view }: TipProps & { view: View }) {
  if (!active || !payload || payload.length === 0 || typeof label !== "number") return null;
  const metric = view === "forecast" ? null : METRICS.find((m) => m.key === view)!;
  return (
    <div className="rounded-md border border-line bg-surface-100 px-3 py-2 text-xs shadow-[var(--shadow-2,var(--shadow-1))]" style={{ fontFamily: "var(--font-mono)" }}>
      <p className="text-ink-muted">{clockAt(label)}</p>
      {view === "forecast"
        ? (() => {
            const f = forecastAt(label);
            return (
              <>
                <p className="text-ink">Forecast {fmt(f.mean)} kg</p>
                <p className="text-ink-secondary">
                  Range {fmt(f.low)} to {fmt(f.high)} kg
                </p>
              </>
            );
          })()
        : payload
            .filter((p) => typeof p.value === "number")
            .map((p) => {
              const i = Number(String(p.dataKey).slice(1));
              return (
                <p key={String(p.dataKey)} className="text-ink">
                  {NODES[i].farmName}: {fmt(p.value as number, metric!.decimals)} {metric!.unit}
                </p>
              );
            })}
    </div>
  );
}

export function SensingChart({ state }: { state: DemoState }) {
  const [view, setView] = useState<View>("forecast");
  // Chart data only changes every few ticks; sample on a coarse step so Recharts is not rebuilt each minute.
  const step = Math.floor(state.tick / 6);
  const forecastData = useMemo(() => forecastSeries(step * 6), [step]);
  const metricData = useMemo(() => (view === "forecast" ? [] : metricSeries(view, step * 6)), [view, step]);
  const metric = view === "forecast" ? null : METRICS.find((m) => m.key === view)!;
  const started = state.tick > 0;
  const f = forecastAt(state.tick);
  const surplus = Math.round(f.mean / 10) * 10 - HERO_CONTRACTED_KG;

  return (
    <div className="fm-card flex h-full min-h-0 flex-col" style={{ padding: "14px 16px" }} data-testid="demo-chart">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="m-0 text-lg font-semibold leading-6 text-ink">
            {view === "forecast" ? "Harvest forecast, Oasis Row tomatoes" : `${metric!.label}, all four nodes`}
          </h3>
          <p className="fm-meta mt-1" style={{ color: "var(--ink-secondary)" }} aria-live="off">
            {view === "forecast"
              ? started
                ? `${fmt(Math.round(f.mean))} kg · range ${fmt(Math.round(f.low))} to ${fmt(Math.round(f.high))} kg · ${surplus > 0 ? `${fmt(surplus)} kg above contracts` : "within contracts"}`
                : "Starts with the first readings"
              : `Unit: ${metric!.unit}${view === "ethylene" ? ` · row 4 flags at ${ETHYLENE_FLAG_PPM.toFixed(1)} ppm` : ""}`}
          </p>
        </div>
        <div role="group" aria-label="Chart view" className="flex flex-wrap gap-1">
          {([["forecast", "Forecast"], ...METRICS.map((m) => [m.key, m.short] as const)] as [View, string][]).map(([key, label]) => (
            <button
              key={key}
              type="button"
              aria-pressed={view === key}
              onClick={() => setView(key)}
              className="fm-btn fm-btn-sm"
              style={
                view === key
                  ? { borderColor: "var(--brand-text)", color: "var(--brand-text)", background: "var(--brand-tint)" }
                  : { borderColor: "transparent", background: "transparent", color: "var(--ink-secondary)" }
              }
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <ul className="m-0 mt-2 flex list-none flex-wrap gap-x-4 gap-y-1 p-0 text-[13px] text-ink-secondary" aria-label="Legend">
        {view === "forecast" ? (
          <>
            <LegendItem stroke={brand.fieldGreen} width={2.25} label="Forecast harvest, kg" />
            <LegendItem stroke={light.lineStrong} width={1.5} dash="5 3" label={`Contracted, ${fmt(HERO_CONTRACTED_KG)} kg`} />
            <li className="flex items-center gap-2">
              <span aria-hidden="true" className="inline-block h-3 w-4 rounded-sm" style={{ background: "rgba(26,27,24,0.1)" }} />
              Range narrows with each reading
            </li>
          </>
        ) : (
          NODES.map((n, i) => (
            <LegendItem key={n.id} stroke={NODE_STYLE[i].stroke} width={NODE_STYLE[i].width} dash={NODE_STYLE[i].dash} label={`${n.farmName}${n.hero ? " (hero farm)" : ""}`} />
          ))
        )}
      </ul>

      <div className="mt-2 h-[240px] w-full md:h-auto md:min-h-0 md:flex-1" role="img" aria-label={view === "forecast" ? "Line chart of the harvest forecast with its range" : `Line chart of ${metric!.label.toLowerCase()} per node`}>
        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
          <ComposedChart data={view === "forecast" ? forecastData : metricData} margin={{ top: 8, right: 28, bottom: 0, left: 0 }}>
            <CartesianGrid vertical={false} stroke={light.line} />
            <XAxis
              type="number"
              dataKey="t"
              domain={[0, TOTAL_TICKS]}
              ticks={X_TICKS}
              tickFormatter={clockAt}
              tick={AXIS}
              tickLine={false}
              axisLine={{ stroke: light.line }}
              interval={0}
            />
            <YAxis
              width={52}
              allowDataOverflow
              tick={AXIS}
              tickLine={false}
              axisLine={false}
              domain={view === "forecast" ? [600, 1400] : ["auto", "auto"]}
              tickFormatter={(v: number) => (view === "forecast" ? fmt(v) : fmt(v, metric!.decimals > 1 ? 1 : 0))}
            />
            <Tooltip content={<Tip view={view} />} cursor={{ stroke: light.lineStrong }} isAnimationActive={false} />
            {view === "forecast" ? (
              <>
                <ReferenceLine y={HERO_CONTRACTED_KG} stroke={light.lineStrong} strokeDasharray="5 3" />
                <Area dataKey="low" stackId="range" stroke="none" fill="none" isAnimationActive={false} activeDot={false} />
                <Area dataKey="band" stackId="range" stroke="none" fill={light.ink} fillOpacity={0.08} isAnimationActive={false} activeDot={false} />
                <Line dataKey="mean" stroke={brand.fieldGreen} strokeWidth={2.25} dot={false} isAnimationActive={false} />
              </>
            ) : (
              <>
                {view === "ethylene" ? <ReferenceLine y={ETHYLENE_FLAG_PPM} stroke={light.lineStrong} strokeDasharray="5 3" /> : null}
                {NODES.map((n, i) => (
                  <Line
                    key={n.id}
                    dataKey={`n${i}`}
                    stroke={NODE_STYLE[i].stroke}
                    strokeWidth={NODE_STYLE[i].width}
                    strokeDasharray={NODE_STYLE[i].dash}
                    dot={false}
                    connectNulls={false}
                    isAnimationActive={false}
                  />
                ))}
              </>
            )}
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function LegendItem({ stroke, width, dash, label }: { stroke: string; width: number; dash?: string; label: string }) {
  return (
    <li className="flex items-center gap-2">
      <svg width="20" height="8" aria-hidden="true">
        <line x1="0" y1="4" x2="20" y2="4" stroke={stroke} strokeWidth={width} strokeDasharray={dash} />
      </svg>
      {label}
    </li>
  );
}
