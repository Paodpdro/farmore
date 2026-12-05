"use client";

import { useState } from "react";
import { colors, semantic } from "@/lib/tokens";
import { cropEmoji, cropLabel, establishmentById, farmById, matches, networkMatches, type Match } from "@/lib/mock-data";

/* Sample matches: farms on the left, kitchens and food banks on the right. */
const all: Match[] = [...matches, ...networkMatches];
const farmIds = [...new Set(all.map((m) => m.farmId))];
const estIds = [...new Set(all.map((m) => m.establishmentId))];

const W = 520;
const ROW = 42;
const H = Math.max(farmIds.length, estIds.length) * ROW + 16;
const LX = 152;
const RX = W - 140;
const fy = (id: string) => 8 + ROW / 2 + farmIds.indexOf(id) * (H - 16 - ROW) / Math.max(1, farmIds.length - 1);
const ey = (id: string) => 8 + ROW / 2 + estIds.indexOf(id) * (H - 16 - ROW) / Math.max(1, estIds.length - 1);
const width = (kg: number) => 2 + (kg / 120) * 9;
const short = (name: string) => name.replace(/ (Farm|Growers|Fields)$/, "");

const FLOW_STYLE = `
.flow-dash{stroke-dasharray:6 10;animation:flow-dash 1.6s linear infinite}
@keyframes flow-dash{to{stroke-dashoffset:-32}}
`;

function tip(m: Match) {
  return `${m.kg} kg ${cropLabel[m.crop].plural} → ${establishmentById(m.establishmentId).name} · ${m.distanceKm} km`;
}

/** Animated flow: curved lines carry kg from farms to kitchens. Hover or focus a line for details. */
export function MatchFlow() {
  const [active, setActive] = useState<string | null>(null);
  const am = all.find((m) => m.id === active) ?? null;

  return (
    <div className="relative">
      <style>{FLOW_STYLE}</style>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="group" aria-label="Sample matches from farms to kitchens. Each line is focusable.">
        {all.map((m) => {
          const y1 = fy(m.farmId);
          const y2 = ey(m.establishmentId);
          const d = `M${LX} ${y1} C${LX + 100} ${y1} ${RX - 100} ${y2} ${RX} ${y2}`;
          const on = active === m.id;
          const dim = active !== null && !on;
          return (
            <g
              key={m.id}
              tabIndex={0}
              role="img"
              aria-label={tip(m)}
              onMouseEnter={() => setActive(m.id)}
              onMouseLeave={() => setActive(null)}
              onFocus={() => setActive(m.id)}
              onBlur={() => setActive(null)}
              className="cursor-pointer outline-none"
              style={{ opacity: dim ? 0.25 : 1, transition: "opacity 200ms" }}
            >
              <path d={d} fill="none" stroke={semantic.surplus} strokeOpacity={on ? 0.55 : 0.3} strokeWidth={width(m.kg)} strokeLinecap="round" />
              <path className="flow-dash" d={d} fill="none" stroke={on ? colors.primaryDeep : semantic.flow} strokeWidth={Math.max(2, width(m.kg) * 0.45)} strokeLinecap="round" />
              {/* wide invisible hit area */}
              <path d={d} fill="none" stroke="transparent" strokeWidth={18} />
            </g>
          );
        })}
        {farmIds.map((id) => {
          const f = farmById(id);
          return (
            <g key={id} transform={`translate(${LX} ${fy(id)})`}>
              <circle r={7} fill={semantic.flow} stroke={colors.white} strokeWidth={2} />
              <text x={-14} y={5} textAnchor="end" fontSize={16} fill={colors.ink}>
                {cropEmoji[f.crop]} {short(f.name)}
              </text>
            </g>
          );
        })}
        {estIds.map((id) => {
          const e = establishmentById(id);
          return (
            <g key={id} transform={`translate(${RX} ${ey(id)})`}>
              <circle r={7} fill={semantic.shortage} stroke={colors.white} strokeWidth={2} />
              <text x={14} y={5} fontSize={16} fill={colors.ink}>
                {e.name.length > 14 ? `${e.name.slice(0, 13).trimEnd()}…` : e.name}
              </text>
            </g>
          );
        })}
      </svg>
      <p aria-live="polite" className="mt-2 min-h-7 text-lg text-ink">
        {am ? tip(am) : <span className="text-ink-muted">Hover a line to see what moves where.</span>}
      </p>
    </div>
  );
}
