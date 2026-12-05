"use client";

import type { ReactNode } from "react";
import type { AttentionItem } from "@/lib/mock-data";
import { surplusBreakdown, type ActivityItem, type DemoState } from "./state";

const toneBox: Record<AttentionItem["tone"], string> = {
  surplus: "border-accent bg-accent-soft",
  shortage: "border-alert bg-alert-soft",
  healthy: "border-primary bg-primary-soft",
  info: "border-ink-muted/40 bg-sea/60",
};
const toneDot: Record<ActivityItem["tone"], string> = {
  surplus: "bg-accent",
  shortage: "bg-alert",
  healthy: "bg-primary",
  info: "bg-ink-muted",
};

function Tile({
  label,
  value,
  sub,
  className = "",
}: {
  label: string;
  value: ReactNode;
  sub?: ReactNode;
  className?: string;
}) {
  return (
    <div className={`rounded-md border p-3 ${className}`}>
      <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-ink-muted">{label}</p>
      <p className="mt-1 font-display text-3xl leading-none tabular-nums text-ink">{value}</p>
      <p className="mt-1.5 min-h-4 text-xs text-ink-muted">{sub}</p>
    </div>
  );
}

export function OverviewPanel({ state }: { state: DemoState }) {
  const { forecast, surplusDetected, rescuedKg } = state;
  const b = surplusBreakdown(state);
  const kg = (n: number) => n.toLocaleString("en-US");

  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Tile label="Predicted yield" value={<>{kg(forecast.predictedKg)} <span className="text-base">kg</span></>} sub="Whole crop, this cycle" className="border-line bg-white" />
        <Tile label="Harvest in" value={<>{forecast.harvestInDays} <span className="text-base">days</span></>} sub="Based on current growth" className="border-line bg-white" />
        <Tile
          label="Expected surplus"
          value={surplusDetected ? <>{kg(b.open)} <span className="text-base">kg</span></> : "—"}
          sub={
            surplusDetected
              ? `${kg(b.held)} held · ${kg(b.committed)} committed · of ${kg(b.total)}`
              : "Not detected yet"
          }
          className="border-accent bg-accent-soft"
        />
        <Tile label="Confidence" value={`${Math.round(forecast.confidence * 100)}%`} sub="Model certainty" className="border-line bg-white" />
      </div>

      <div
        className={`flex items-center justify-between gap-3 rounded-md border px-3 py-2 ${
          rescuedKg > 0 ? "border-primary bg-primary-soft" : "border-dashed border-line bg-white/50"
        }`}
      >
        <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-ink-muted">Food rescued</p>
        <p className="text-sm text-ink-muted">
          {rescuedKg > 0 ? (
            <span className="font-display text-2xl tabular-nums text-primary-deep">{kg(rescuedKg)} kg</span>
          ) : (
            "Appears when a delivery completes"
          )}
        </p>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <section aria-labelledby="demo-attention-h">
          <h3 id="demo-attention-h" className="mb-1.5 text-sm font-semibold text-ink">Needs your attention</h3>
          <ul className="flex flex-col gap-1.5">
            {state.attention.slice(0, 4).map((item) => (
              <li key={item.id} className={`rounded-sm border-l-4 px-3 py-1.5 ${toneBox[item.tone]}`}>
                <p className="text-sm font-medium leading-snug text-ink">{item.title}</p>
                <p className="text-xs leading-snug text-ink-muted">{item.detail}</p>
              </li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="demo-activity-h">
          <h3 id="demo-activity-h" className="mb-1.5 text-sm font-semibold text-ink">Activity</h3>
          {state.activity.length === 0 ? (
            <p className="rounded-sm border border-dashed border-line px-3 py-2 text-sm text-ink-muted">
              Nothing yet. Accept a match in Marketplace and it is logged here.
            </p>
          ) : (
            <ul className="flex flex-col gap-1.5">
              {state.activity.slice(0, 4).map((a) => (
                <li key={a.id} className="flex items-start gap-2 text-sm text-ink">
                  <span aria-hidden="true" className={`mt-1.5 size-2 shrink-0 rounded-full ${toneDot[a.tone]}`} />
                  <span className="leading-snug">{a.text}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
