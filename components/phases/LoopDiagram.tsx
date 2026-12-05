"use client";

import { motion } from "framer-motion";
import { useMotionPaused } from "@/components/shell";
import { motion as tokens } from "@/lib/tokens";

const C = 150;
const R = 92;
const NODE_R = 36;
const TRIM = 26; // degrees trimmed at each end of an arc so arrows clear the nodes

const nodes = [
  { label: ["Farm"], angle: -90 },
  { label: ["Buyer"], angle: 0 },
  { label: ["Organic", "waste"], angle: 90 },
  { label: ["Compost"], angle: 180 },
] as const;

const pt = (deg: number) => {
  const r = (deg * Math.PI) / 180;
  return { x: C + R * Math.cos(r), y: C + R * Math.sin(r) };
};

const arcs = nodes.map((n) => {
  const s = pt(n.angle + TRIM);
  const e = pt(n.angle + 90 - TRIM);
  return `M${s.x.toFixed(1)} ${s.y.toFixed(1)} A${R} ${R} 0 0 1 ${e.x.toFixed(1)} ${e.y.toFixed(1)}`;
});

/** Farm to buyer to organic waste to compost and back to the farm. Neutral nodes, one green route. */
export function LoopDiagram({ className = "" }: { className?: string }) {
  const paused = useMotionPaused();
  return (
    <svg
      viewBox="0 0 300 300"
      role="img"
      aria-label="Circular diagram: the farm sells to a buyer, the buyer's organic waste becomes compost, and the compost returns to the farm."
      className={className}
      data-testid="loop-diagram"
    >
      <defs>
        <marker id="loop-arrow" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M0 0 L8 4 L0 8 Z" fill="var(--sprout-green)" />
        </marker>
      </defs>
      {arcs.map((d, i) =>
        paused ? (
          <path key={i} d={d} fill="none" stroke="var(--sprout-green)" strokeWidth={2} markerEnd="url(#loop-arrow)" />
        ) : (
          <motion.path
            key={i}
            d={d}
            fill="none"
            stroke="var(--sprout-green)"
            strokeWidth={2}
            markerEnd="url(#loop-arrow)"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.4, ease: tokens.ease, delay: 0.1 + i * 0.1 }}
          />
        ),
      )}
      {nodes.map((n, i) => {
        const p = pt(n.angle);
        const key = i === 0;
        return (
          <g key={n.label.join(" ")}>
            <circle
              cx={p.x}
              cy={p.y}
              r={NODE_R}
              fill={key ? "var(--brand-tint)" : "var(--surface-100)"}
              stroke={key ? "var(--brand-text)" : "var(--line-strong)"}
              strokeWidth={1.5}
            />
            <text textAnchor="middle" fontSize={13} fontWeight={500} className="fill-ink">
              {n.label.map((line, li) => (
                <tspan key={line} x={p.x} y={p.y + 4.5 + (li - (n.label.length - 1) / 2) * 15}>
                  {line}
                </tspan>
              ))}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
