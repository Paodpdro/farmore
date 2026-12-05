"use client";

import { motion } from "framer-motion";
import { colors, semantic } from "@/lib/tokens";
import { useMotionPaused } from "@/components/shell";

const C = 130;
const R = 88;
const NODE_R = 27;
const TRIM = 33; // degrees trimmed at each end of an arc so arrows clear the nodes

const nodes = [
  { label: "Farm", angle: -90, fill: semantic.flow, text: colors.white, stroke: "none" },
  { label: "Kitchen", angle: 0, fill: "url(#phases-kitchen-grad)", text: colors.ink, stroke: "none" },
  { label: "Waste", angle: 90, fill: colors.inkMuted, text: colors.white, stroke: "none" },
  { label: "Compost", angle: 180, fill: colors.sandDeep, text: colors.ink, stroke: colors.inkMuted },
] as const;

const pt = (deg: number) => {
  const r = (deg * Math.PI) / 180;
  return { x: C + R * Math.cos(r), y: C + R * Math.sin(r) };
};

const arcs = nodes.map((n, i) => {
  const a0 = n.angle + TRIM;
  const a1 = n.angle + 90 - TRIM;
  const s = pt(a0);
  const e = pt(a1);
  void i;
  return `M${s.x.toFixed(1)} ${s.y.toFixed(1)} A${R} ${R} 0 0 1 ${e.x.toFixed(1)} ${e.y.toFixed(1)}`;
});

export function LoopDiagram() {
  const paused = useMotionPaused();
  return (
    <div>
      <svg
        viewBox="0 0 260 260"
        role="img"
        aria-label="Circular diagram of the full cycle: food grown on the farm goes to the kitchen, the kitchen's organic waste becomes compost, and compost returns to the farm."
        className="mx-auto h-auto w-full max-w-[280px]"
      >
        <defs>
          <linearGradient id="phases-kitchen-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={semantic.shortage} />
            <stop offset="1" stopColor={semantic.flow} />
          </linearGradient>
          <marker id="phases-loop-arrow" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M0 0 L8 4 L0 8 Z" fill={semantic.flow} />
          </marker>
        </defs>
        {arcs.map((d, i) => (
          <path key={i} d={d} fill="none" stroke={semantic.flow} strokeWidth={2} markerEnd="url(#phases-loop-arrow)" />
        ))}
        {nodes.map((n) => {
          const p = pt(n.angle);
          return (
            <g key={n.label}>
              <circle cx={p.x} cy={p.y} r={NODE_R} fill={n.fill} stroke={n.stroke} strokeWidth={1.5} />
              <text x={p.x} y={p.y + 4} textAnchor="middle" fontSize={11} fontWeight={600} fill={n.text}>
                {n.label}
              </text>
            </g>
          );
        })}
        {paused ? (
          <circle cx={C} cy={C - R} r={4.5} fill={semantic.surplus} opacity={0} />
        ) : (
          <motion.g
            animate={{ rotate: 360 }}
            transition={{ duration: 16, ease: "linear", repeat: Infinity }}
            style={{ transformOrigin: `${C}px ${C}px`, transformBox: "view-box" }}
          >
            <circle cx={C} cy={C} r={R} fill="none" />
            <circle cx={C + R * Math.cos(Math.PI / 4)} cy={C - R * Math.sin(Math.PI / 4)} r={4.5} fill={semantic.surplus} />
          </motion.g>
        )}
      </svg>
      <ol className="sr-only">
        <li>Farm: grows food for kitchens.</li>
        <li>Kitchen: uses the food.</li>
        <li>Waste: the kitchen&apos;s organic waste is collected.</li>
        <li>Compost: returned to the farm.</li>
      </ol>
    </div>
  );
}
