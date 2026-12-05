import { colors, semantic } from "@/lib/tokens";
import { matches } from "@/lib/mock-data";

const kitchens = matches.length;
const totalKg = matches.reduce((s, m) => s + m.kg, 0);
const W = 260;
const H = 150;
const targetYs = matches.map((_, i) => 30 + (i * (H - 60)) / Math.max(1, matches.length - 1));

export const connectLine = `${totalKg} kg matched to ${kitchens} kitchens nearby`;

export function ConnectArt() {
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={`Illustration: one farm surplus of ${totalKg} kilograms is matched to ${kitchens} kitchens with a shortage.`}
      className="h-auto w-full max-w-[280px]"
    >
      <defs>
        <marker id="phases-connect-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M0 0 L8 4 L0 8 Z" fill={semantic.flow} />
        </marker>
      </defs>
      {targetYs.map((ty, i) => (
        <g key={i}>
          <line
            x1={64}
            y1={H / 2}
            x2={186}
            y2={ty}
            stroke={semantic.flow}
            strokeWidth={1.75}
            markerEnd="url(#phases-connect-arrow)"
          />
          <circle cx={208} cy={ty} r={13} fill={semantic.shortage} />
        </g>
      ))}
      <circle cx={44} cy={H / 2} r={22} fill={semantic.surplus} />
      <text x={44} y={H / 2 + 4} textAnchor="middle" fontSize={11} fontWeight={600} fill={colors.ink}>
        {totalKg} kg
      </text>
    </svg>
  );
}
