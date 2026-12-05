"use client";

import { useEffect, useRef } from "react";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Button, Chip } from "@/components/shell";
import { colors, semantic } from "@/lib/tokens";
import {
  SAMPLE_LABEL,
  cropEmoji,
  cropLabel,
  farmById,
  farmSensorStatus,
  forecastByFarm,
  forecastCurveFor,
} from "@/lib/mock-data";

const kg = (n: number) => `${Math.round(n).toLocaleString("en-US")} kg`;
const STATUS_TONE = { online: "healthy", syncing: "surplus", offline: "shortage" } as const;

type Row = { day: number; predicted: number; committed: number; surplus: [number, number] };

function ChartTip({ active, payload }: { active?: boolean; payload?: { payload: Row }[] }) {
  if (!active || !payload?.length) return null;
  const r = payload[0].payload;
  return (
    <div className="rounded-sm border border-line bg-white px-2.5 py-1.5 text-xs text-ink shadow-sm">
      <p className="font-medium">Day {r.day}</p>
      <p>Predicted {kg(r.predicted)}</p>
      <p className="text-ink-muted">Ordered {kg(r.committed)}</p>
    </div>
  );
}

/** Side card for one farm on the hero map. */
export default function FarmCard({
  farmId,
  onClose,
  onShowInDemo,
}: {
  farmId: string;
  onClose: () => void;
  onShowInDemo: (id: string) => void;
}) {
  const farm = farmById(farmId);
  const f = forecastByFarm(farmId);
  const status = farmSensorStatus(farmId);
  const data: Row[] = forecastCurveFor(farmId).map((p) => ({
    day: p.day,
    predicted: p.predictedKg,
    committed: p.committedKg,
    surplus: [p.committedKg, Math.max(p.committedKg, p.predictedKg)],
  }));
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
  }, [farmId]);

  return (
    <section
      aria-labelledby="farm-card-title"
      className="pointer-events-auto rounded-lg border border-line bg-white/95 p-5 shadow-[0_18px_50px_-24px] shadow-ink/40 backdrop-blur"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.12em] text-ink-muted">
            {farm.area} · {SAMPLE_LABEL}
          </p>
          <h2 id="farm-card-title" ref={headingRef} tabIndex={-1} className="mt-1 font-display text-2xl leading-tight text-ink outline-none">
            <span aria-hidden="true">{cropEmoji[farm.crop]} </span>
            {farm.name}
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close farm card"
          className="inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-line text-ink hover:bg-bg"
        >
          <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
            <path d="M3 3l8 8M11 3l-8 8" />
          </svg>
        </button>
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3">
        <div>
          <dt className="text-xs text-ink-muted">Predicted yield</dt>
          <dd className="font-display text-2xl leading-none text-ink tabular-nums">{kg(f.predictedKg)}</dd>
        </div>
        <div>
          <dt className="text-xs text-ink-muted">Surplus</dt>
          <dd className="font-display text-2xl leading-none text-ink tabular-nums">{kg(f.surplusKg)}</dd>
        </div>
        <div>
          <dt className="text-xs text-ink-muted">Harvest in</dt>
          <dd className="text-base font-medium text-ink">{f.harvestInDays} days</dd>
        </div>
        <div>
          <dt className="text-xs text-ink-muted">Sensor {farm.sensorId}</dt>
          <dd className="mt-0.5">
            <Chip tone={STATUS_TONE[status]} dot>
              <span className="capitalize">{status}</span>
            </Chip>
          </dd>
        </div>
      </dl>

      <figure className="mt-4">
        <figcaption className="text-xs text-ink-muted">
          Predicted {cropLabel[farm.crop].plural} vs. orders, next 21 days
        </figcaption>
        <div className="mt-1 h-28" role="img" aria-label={`Yield forecast: ${kg(f.predictedKg)} predicted against ${kg(f.predictedKg - f.surplusKg)} already ordered.`}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 6, right: 4, bottom: 0, left: 4 }}>
              <XAxis dataKey="day" hide />
              <YAxis hide domain={[0, "dataMax"]} />
              <Tooltip content={<ChartTip />} cursor={{ stroke: colors.line }} isAnimationActive={false} />
              <Area dataKey="surplus" stroke="none" fill={semantic.surplus} fillOpacity={0.35} isAnimationActive={false} />
              <Area dataKey="committed" stroke={colors.inkMuted} strokeDasharray="4 3" fill="none" strokeWidth={1.5} isAnimationActive={false} />
              <Area dataKey="predicted" stroke={semantic.flow} fill="none" strokeWidth={2} isAnimationActive={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </figure>

      <Button className="mt-4 w-full" onClick={() => onShowInDemo(farm.id)}>
        See this farm in the demo
      </Button>
    </section>
  );
}
