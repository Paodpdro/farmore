"use client";

import { colors, semantic } from "@/lib/tokens";

/* Three-node cycle: farm -> kitchen -> compost -> farm. */
const C = 100;
const R = 64;
const NODE_R = 25;
const TRIM = 30; // degrees trimmed at each end so arrows clear the nodes

const nodes = [
  { label: "Farm", angle: -90, fill: semantic.flow, text: colors.white, stroke: "none" },
  { label: "Kitchen", angle: 30, fill: semantic.shortageSoft, text: colors.ink, stroke: semantic.shortage },
  { label: "Compost", angle: 150, fill: colors.sandDeep, text: colors.ink, stroke: "none" },
] as const;

/* Arc colour = what travels along it. */
const arcColor = [semantic.surplus, colors.inkMuted, semantic.flow];

const pt = (deg: number) => {
  const r = (deg * Math.PI) / 180;
  return { x: C + R * Math.cos(r), y: C + R * Math.sin(r) };
};

const arcs = nodes.map((n) => {
  const s = pt(n.angle + TRIM);
  const e = pt(n.angle + 120 - TRIM);
  return `M${s.x.toFixed(1)} ${s.y.toFixed(1)} A${R} ${R} 0 0 1 ${e.x.toFixed(1)} ${e.y.toFixed(1)}`;
});

const NODE_TIP: Record<string, string> = {
  Farm: "Farm: grows produce for nearby kitchens",
  Kitchen: "Kitchen: uses the produce, sets aside organic waste",
  Compost: "Compost: waste returns to the farm as fertiliser",
};

const LOOP_STYLE = `
.loop-dash{stroke-dasharray:10 70;animation:loop-dash 2.4s linear infinite}
@keyframes loop-dash{from{stroke-dashoffset:80}to{stroke-dashoffset:0}}
.loop-node{transition:transform .25s ease;cursor:default}
.loop-node:hover{transform:scale(1.12)}
`;

export function LoopDiagram({ className = "" }: { className?: string }) {
  return (
    <div className={className}>
      <style>{LOOP_STYLE}</style>
      <svg
        viewBox="0 0 200 200"
        role="img"
        aria-label="The full loop: produce goes from the farm to the kitchen, the kitchen's organic waste becomes compost, and compost returns to the farm."
        className="h-auto w-full max-w-[320px]"
      >
        <defs>
          {arcColor.map((c, i) => (
            <marker key={i} id={`loop-arrow-${i}`} viewBox="0 0 8 8" refX="6" refY="4" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M0 0 L8 4 L0 8 Z" fill={c} />
            </marker>
          ))}
        </defs>
        {arcs.map((d, i) => (
          <g key={i}>
            <path d={d} fill="none" stroke={arcColor[i]} strokeOpacity={0.35} strokeWidth={2} markerEnd={`url(#loop-arrow-${i})`} />
            <path className="loop-dash" d={d} fill="none" stroke={arcColor[i]} strokeWidth={2.5} strokeLinecap="round" />
          </g>
        ))}
        {nodes.map((n) => {
          const p = pt(n.angle);
          return (
            <g key={n.label} className="loop-node" style={{ transformOrigin: `${p.x}px ${p.y}px` }}>
              <title>{NODE_TIP[n.label]}</title>
              <circle cx={p.x} cy={p.y} r={NODE_R} fill={n.fill} stroke={n.stroke} strokeWidth={1.5} />
              <text x={p.x} y={p.y + 4} textAnchor="middle" fontSize={10.5} fontWeight={600} fill={n.text}>
                {n.label}
              </text>
            </g>
          );
        })}
      </svg>
      <ol className="sr-only">
        <li>Farm: grows produce for kitchens.</li>
        <li>Kitchen: uses the produce; its organic waste is collected.</li>
        <li>Compost: the waste becomes compost and returns to the farm.</li>
      </ol>
    </div>
  );
}
