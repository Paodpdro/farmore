import { brand, dark, light, scene } from "@/lib/tokens";
import { establishments, heroFarm } from "@/lib/mock-data";
import { BUYERS, EST_PTS, FARM_PTS, HERO_IDX, HUB, OUTLINE_XY, ROUTES, ROUTED_BUYERS, SHORT_BUYER } from "./scene-data";

/**
 * Static network frame: the whole of Qatar with farms, the hub, buyers and routes,
 * drawn top-down in SVG. Shown while the 3D scene loads, without WebGL, or if it fails.
 * Decorative (the parent is aria-hidden); the hero's sr-only text describes the scene.
 */
const K = 30; // svg units per world unit
const PAD = 22;

const sx = (x: number) => x * K;
const sy = (y: number) => -y * K;

const pts = OUTLINE_XY.map(([x, y]) => [sx(x), sy(y)] as const);
const MIN_X = Math.min(...pts.map((p) => p[0])) - PAD;
const MAX_X = Math.max(...pts.map((p) => p[0])) + PAD + 40; // room for right-hand labels
const MIN_Y = Math.min(...pts.map((p) => p[1])) - PAD;
const MAX_Y = Math.max(...pts.map((p) => p[1])) + PAD;

const LAND_D = "M" + pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join("L") + "Z";

function routePath(a: { x: number; y: number }, b: { x: number; y: number }) {
  const x1 = sx(a.x);
  const y1 = sy(a.y);
  const x2 = sx(b.x);
  const y2 = sy(b.y);
  const len = Math.hypot(x2 - x1, y2 - y1);
  const nx = (y2 - y1) / len;
  const ny = -(x2 - x1) / len;
  const bend = len * 0.12;
  return `M${x1.toFixed(1)} ${y1.toFixed(1)}Q${((x1 + x2) / 2 + nx * bend).toFixed(1)} ${((y1 + y2) / 2 + ny * bend).toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
}

const LABEL: React.SVGProps<SVGTextElement> = {
  fontFamily: "var(--font-mono)",
  fontSize: 11,
  fill: light.inkSecondary,
  stroke: light.surface100,
  strokeWidth: 3.5,
  paintOrder: "stroke",
  strokeLinejoin: "round",
};

export function HeroFallback({ className = "" }: { className?: string }) {
  const hero = FARM_PTS[HERO_IDX];
  const short = SHORT_BUYER >= 0 ? EST_PTS[SHORT_BUYER] : null;
  return (
    <div className={`bg-surface-200 ${className}`}>
      <svg
        viewBox={`${MIN_X.toFixed(1)} ${MIN_Y.toFixed(1)} ${(MAX_X - MIN_X).toFixed(1)} ${(MAX_Y - MIN_Y).toFixed(1)}`}
        preserveAspectRatio="xMidYMid meet"
        className="h-full w-full"
        focusable="false"
      >
        <path d={LAND_D} fill={scene.land} stroke={scene.landSide} strokeWidth={2} strokeLinejoin="round" />
        <g fill="none" strokeLinecap="round">
          {ROUTES.filter((r) => !r.active).map((r) => (
            <path key={r.id} d={routePath(r.from, r.to)} stroke={brand.sproutGreen} strokeWidth={2} vectorEffect="non-scaling-stroke" />
          ))}
          {ROUTES.filter((r) => r.active).map((r) => (
            <path key={r.id} d={routePath(r.from, r.to)} stroke={brand.fieldGreen} strokeWidth={2} vectorEffect="non-scaling-stroke" />
          ))}
        </g>
        {EST_PTS.map((p, i) => (
          <circle
            key={p.id}
            cx={sx(p.x)}
            cy={sy(p.y)}
            r={ROUTED_BUYERS.includes(i) ? 4 : 3.5}
            fill={light.ink}
            stroke={brand.chalk}
            strokeWidth={1.5}
          >
            <title>{establishments[i].name}</title>
          </circle>
        ))}
        {BUYERS.map((b, i) =>
          b.remainingKg > 0 ? (
            <circle key={i} cx={sx(EST_PTS[i].x) + 6} cy={sy(EST_PTS[i].y) - 5} r={3} fill={dark.warning} stroke={brand.chalk} strokeWidth={1.2} />
          ) : null,
        )}
        {FARM_PTS.map((p, i) => (
          <circle key={p.id} cx={sx(p.x)} cy={sy(p.y)} r={i === HERO_IDX ? 6.5 : 5} fill={brand.fieldGreen} stroke={brand.chalk} strokeWidth={1.8} />
        ))}
        <g>
          <circle cx={sx(HUB.x)} cy={sy(HUB.y)} r={11} fill={brand.fieldGreen} stroke={brand.chalk} strokeWidth={2.5} />
          <circle cx={sx(HUB.x)} cy={sy(HUB.y)} r={3.4} fill={brand.chalk} />
        </g>
        <line x1={sx(hero.x)} y1={sy(hero.y) - 8} x2={sx(hero.x)} y2={sy(hero.y) - 26} stroke={light.lineStrong} strokeWidth={1} vectorEffect="non-scaling-stroke" />
        <text {...LABEL} x={sx(hero.x)} y={sy(hero.y) - 30} textAnchor="end">
          {heroFarm.name}
        </text>
        <text {...LABEL} x={sx(HUB.x) + 17} y={sy(HUB.y) + 4}>
          {HUB.name}
        </text>
        {short ? (
          <text {...LABEL} x={sx(short.x) + 14} y={sy(short.y) + 4}>
            {establishments[SHORT_BUYER].name}
          </text>
        ) : null}
      </svg>
    </div>
  );
}
