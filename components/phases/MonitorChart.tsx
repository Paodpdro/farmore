"use client";

import { Area, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useMotionPaused } from "@/components/shell";
import { TooltipBox } from "@/components/charts/ChartTooltip";
import { useInViewOnce } from "@/components/charts/useInViewOnce";
import { colors, semantic } from "@/lib/tokens";
import { SURPLUS_START_DAY, heroForecastCurve } from "@/lib/mock-data";

type Row = { day: number; predicted: number; demand: number; gap: [number, number] | null };

const data: Row[] = heroForecastCurve.map((p) => ({
  day: p.day,
  predicted: p.predictedKg,
  demand: p.committedKg,
  gap: p.day >= SURPLUS_START_DAY ? [p.committedKg, Math.max(p.committedKg, p.predictedKg)] : null,
}));

/** Predicted yield vs. demand over the season, surplus shaded amber. The lines draw in on scroll. */
export function MonitorChart() {
  const paused = useMotionPaused();
  const [ref, seen] = useInViewOnce<HTMLDivElement>();
  const last = data[data.length - 1];
  return (
    <div
      ref={ref}
      className="h-72 md:h-80"
      role="img"
      aria-label={`Line chart, sample data: predicted yield rises to ${last.predicted} kg over ${last.day} days, against ${last.demand} kg of orders. The gap from day ${SURPLUS_START_DAY} is surplus.`}
    >
      {seen ? (
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data} margin={{ top: 10, right: 12, bottom: 4, left: -6 }}>
            <XAxis
              dataKey="day"
              tickLine={false}
              axisLine={{ stroke: colors.line }}
              tick={{ fill: colors.inkMuted, fontSize: 13 }}
              ticks={[0, 7, 14, 21]}
              tickFormatter={(d: number) => (d === 0 ? "Today" : `Day ${d}`)}
            />
            <YAxis tickLine={false} axisLine={false} tick={{ fill: colors.inkMuted, fontSize: 13 }} unit=" kg" width={70} />
            <Tooltip
              cursor={{ stroke: colors.line }}
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const r = payload[0].payload as Row;
                const extra = r.predicted - r.demand;
                return (
                  <TooltipBox title={r.day === 0 ? "Today" : `Day ${r.day}`}>
                    <p>Predicted {r.predicted.toLocaleString("en-US")} kg</p>
                    <p>Demand {r.demand.toLocaleString("en-US")} kg</p>
                    {extra > 0 ? <p className="font-medium text-ink">Surplus {extra.toLocaleString("en-US")} kg</p> : null}
                  </TooltipBox>
                );
              }}
            />
            <Area dataKey="gap" stroke="none" fill={semantic.surplus} fillOpacity={0.4} isAnimationActive={!paused} animationBegin={900} animationDuration={700} />
            <Line dataKey="demand" stroke={colors.ink} strokeWidth={2} strokeDasharray="6 5" dot={false} isAnimationActive={!paused} animationDuration={1400} />
            <Line dataKey="predicted" stroke={semantic.flow} strokeWidth={3} dot={false} isAnimationActive={!paused} animationDuration={1600} />
          </ComposedChart>
        </ResponsiveContainer>
      ) : null}
    </div>
  );
}
