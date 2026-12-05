import { colors } from "@/lib/tokens";
import { establishments } from "@/lib/mock-data";
import { EST_PTS, FARM_PTS, HERO_IDX, OUTLINE_XY } from "./scene-data";

/* ------------------------------------------------------------------ */
/* Static map: shown while the 3D scene loads, and without WebGL        */
/* ------------------------------------------------------------------ */

const K = 8; // svg units per world unit
const VS = 0.72; // vertical squash = tilt
const DEPTH = 3.4;
const sx = (x: number) => x * K;
const sy = (y: number) => -y * K * VS;
const pts = OUTLINE_XY.map(([x, y]) => [sx(x), sy(y)] as const);
const PAD = 16;
export const MAP_BOX = (() => {
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const minX = Math.min(...xs) - PAD;
  const minY = Math.min(...ys) - PAD * 2.2;
  return { minX, minY, w: Math.max(...xs) + PAD - minX, h: Math.max(...ys) + PAD + DEPTH - minY };
})();
const LAND_D = "M" + pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join("L") + "Z";

/** Farm position as a percentage of the static map box (for DOM labels on top of it). */
export function mapPercent(i: number) {
  const p = FARM_PTS[i];
  return { left: ((sx(p.x) - MAP_BOX.minX) / MAP_BOX.w) * 100, top: ((sy(p.y) - MAP_BOX.minY) / MAP_BOX.h) * 100 };
}

export function StaticMap({ className = "", visibleFarms }: { className?: string; visibleFarms?: boolean[] }) {
  return (
    <svg
      viewBox={`${MAP_BOX.minX.toFixed(1)} ${MAP_BOX.minY.toFixed(1)} ${MAP_BOX.w.toFixed(1)} ${MAP_BOX.h.toFixed(1)}`}
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <g stroke={colors.sandDeep} strokeWidth={1.2} strokeLinejoin="round">
        <path d={LAND_D} fill={colors.sandDeep} transform={`translate(0 ${DEPTH})`} />
        <path d={LAND_D} fill={colors.sand} />
      </g>
      {EST_PTS.map((p, i) =>
        establishments[i].shortages.length ? <circle key={p.id} cx={sx(p.x)} cy={sy(p.y)} r={2} fill={colors.alert} /> : null,
      )}
      {FARM_PTS.map((p, i) =>
        visibleFarms && !visibleFarms[i] ? null : (
          <g key={p.id}>
            <circle cx={sx(p.x)} cy={sy(p.y)} r={i === HERO_IDX ? 6 : 4.6} fill="none" stroke={colors.accent} strokeWidth={1.2} />
            <circle cx={sx(p.x)} cy={sy(p.y)} r={i === HERO_IDX ? 3.6 : 2.8} fill={colors.primary} stroke={colors.white} strokeWidth={0.8} />
          </g>
        ),
      )}
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Static farm: the opening shot while the 3D scene loads               */
/* ------------------------------------------------------------------ */

export function StaticFarm({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="fallback-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={colors.sea} />
          <stop offset="0.55" stopColor={colors.accentSoft} />
        </linearGradient>
      </defs>
      <rect width="1600" height="900" fill="url(#fallback-sky)" />
      <path d="M0 470 Q260 420 520 455 T1040 440 T1600 450 V900 H0Z" fill={colors.sandDeep} />
      <path d="M0 520 Q320 480 700 505 T1600 500 V900 H0Z" fill={colors.sand} />
      {/* greenhouse tunnels */}
      {[0, 1, 2, 3, 4].map((i) => (
        <path key={i} d={`M${880 + i * 70} 560 a 34 34 0 0 1 68 0 Z`} fill={colors.white} opacity={0.92} stroke={colors.line} />
      ))}
      {/* crop rows */}
      {Array.from({ length: 9 }, (_, i) => (
        <path key={i} d={`M${760 - i * 18} ${610 + i * 28} L${1480 + i * 10} ${610 + i * 28}`} stroke={i % 3 ? colors.primary : colors.primaryDeep} strokeWidth={9 + i} strokeLinecap="round" />
      ))}
      {/* palms */}
      {[0, 1, 2, 3].map((i) => (
        <g key={i} transform={`translate(${1100 + i * 120} ${520 - (i % 2) * 8})`}>
          <rect x={-3} y={-60} width={6} height={60} fill={colors.inkMuted} />
          <ellipse cx={0} cy={-62} rx={30} ry={10} fill={colors.primaryDeep} />
        </g>
      ))}
      {/* sensor */}
      <g transform="translate(1180 700)">
        <rect x={-2} y={-70} width={4} height={70} fill={colors.primaryDeep} />
        <rect x={-10} y={-78} width={20} height={12} rx={2} fill={colors.primaryDeep} />
        <circle cx={0} cy={-82} r={4} fill={colors.accent} />
        <ellipse cx={0} cy={0} rx={40} ry={9} fill="none" stroke={colors.accent} strokeWidth={2} opacity={0.6} />
      </g>
    </svg>
  );
}
