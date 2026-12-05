"use client";

import { StatTile } from "@/components/shell";
import { fmt } from "./sim";
import type { Totals } from "./state";

/** Four stat tiles, the key one wider and in field green. Sources sit in one caption below. */
export function KpiRow({ t }: { t: Totals }) {
  const gain = t.earnedQar - t.auctionQar;
  const pct = t.gradedKg > 0 ? Math.round((t.keptKg / t.gradedKg) * 100) : 0;
  return (
    <div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-[1.4fr_1fr_1fr_1fr] [&_.fm-card]:!p-3 [&_.fm-stat-value]:!text-[26px] [&_.fm-stat-value]:!leading-8 [&_.fm-stat-value]:!mt-0" data-testid="demo-kpis">
        <div className="fm-card col-span-2 lg:col-span-1">
          <StatTile
            keyFigure
            label="Routed today"
            value={fmt(t.routedKg)}
            unit=" kg"
            note={`of ${fmt(t.gradedKg)} kg graded at the station`}
          />
        </div>
        <div className="fm-card">
          <StatTile
            label="Earned by farms (estimate)"
            value={`QAR ${fmt(t.earnedQar)}`}
            note={
              t.earnedQar > 0 ? (
                <>
                  <b>{gain >= 0 ? "+" : "-"}QAR {fmt(Math.abs(gain))}</b> vs auction price
                </>
              ) : (
                "vs auction price"
              )
            }
          />
        </div>
        <div className="fm-card">
          <StatTile label="Kept from loss" value={fmt(t.keptKg)} unit=" kg" note={`${pct}% of graded volume`} />
        </div>
        <div className="fm-card">
          <StatTile label="Buyers served" value={fmt(t.buyersServed)} note={`of ${t.buyersWithNeed} with an open need`} />
        </div>
      </div>
    </div>
  );
}
