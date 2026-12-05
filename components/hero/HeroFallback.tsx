import { colors } from "@/lib/tokens";
import { establishments, farms } from "@/lib/mock-data";
import { ARCS, EST_PTS, EST_SCHEDULE, FARM_PTS, HERO_IDX, OUTLINE_XY } from "./scene-data";

/** Static 2D version of the hero map: same projection, tilted by a vertical squash. */
const K = 8; // svg units per world unit
const VS = 0.72; // vertical squash = tilt
const DEPTH = 3.4;

const sx = (x: number) => x * K;
const sy = (y: number) => -y * K * VS;

const pts = OUTLINE_XY.map(([x, y]) => [sx(x), sy(y)] as const);
const xs = pts.map((p) => p[0]);
const ys = pts.map((p) => p[1]);
const PAD = 14;
const MIN_X = Math.min(...xs) - PAD;
const MIN_Y = Math.min(...ys) - PAD;
const W = Math.max(...xs) + PAD - MIN_X;
const H = Math.max(...ys) + PAD + DEPTH - MIN_Y;

const LAND_D = "M" + pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join("L") + "Z";

function arcPath(fi: number, ei: number) {
  const a = FARM_PTS[fi];
  const b = EST_PTS[ei];
  const x1 = sx(a.x);
  const y1 = sy(a.y);
  const x2 = sx(b.x);
  const y2 = sy(b.y);
  const lift = 8 + Math.hypot(x2 - x1, y2 - y1) * 0.35;
  return `M${x1.toFixed(1)} ${y1.toFixed(1)}Q${((x1 + x2) / 2).toFixed(1)} ${(((y1 + y2) / 2) - lift).toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
}

const STYLE = `
.hero-ping{transform-box:fill-box;transform-origin:center;animation:hero-ping 2.8s ease-out infinite}
@keyframes hero-ping{0%{opacity:.55;transform:scale(.7)}100%{opacity:0;transform:scale(2.6)}}
`;

export function HeroFallback({ className = "" }: { className?: string }) {
  return (
    <div className={`bg-sea ${className}`}>
      <style>{STYLE}</style>
      <svg
        viewBox={`${MIN_X.toFixed(1)} ${MIN_Y.toFixed(1)} ${W.toFixed(1)} ${H.toFixed(1)}`}
        preserveAspectRatio="xMaxYMid meet"
        className="h-full w-full"
        focusable="false"
      >
        <g stroke={colors.sandDeep} strokeWidth={1.2} strokeLinejoin="round">
          <path d={LAND_D} fill={colors.sandDeep} transform={`translate(0 ${DEPTH})`} />
          <path d={LAND_D} fill={colors.sandDeep} transform={`translate(0 ${DEPTH / 2})`} />
          <path d={LAND_D} fill={colors.sand} />
        </g>
        <g fill="none" stroke={colors.primary} strokeWidth={1.1} strokeLinecap="round" opacity={0.85}>
          {ARCS.map((a) => (
            <path key={a.id} d={arcPath(a.farmIdx, a.estIdx)} />
          ))}
        </g>
        {EST_PTS.map((p, i) => (
          <circle
            key={p.id}
            cx={sx(p.x)}
            cy={sy(p.y)}
            r={2.2}
            fill={EST_SCHEDULE[i] ? colors.primary : colors.inkMuted}
          >
            <title>{establishments[i].name}</title>
          </circle>
        ))}
        {FARM_PTS.map((p, i) => (
          <g key={p.id}>
            <circle className="hero-ping" cx={sx(p.x)} cy={sy(p.y)} r={4} fill="none" stroke={colors.primary} strokeWidth={1} />
            <circle
              cx={sx(p.x)}
              cy={sy(p.y)}
              r={i === HERO_IDX ? 4 : 3}
              fill={colors.primary}
              stroke={colors.white}
              strokeWidth={1}
            >
              <title>{farms[i].name}</title>
            </circle>
          </g>
        ))}
      </svg>
    </div>
  );
}
