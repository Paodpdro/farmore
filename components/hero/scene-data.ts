import { QATAR_BOUNDS, QATAR_OUTLINE } from "@/lib/qatar-outline";
import { cropLabel, establishments, farms, forecasts, HERO_FARM_ID, matches, networkMatches } from "@/lib/mock-data";
import { BUYERS_IN, DELIVER, FARMS_IN, FEED, READOUT_IN, READOUT_OUT } from "./timeline";

/** World units per degree of latitude. */
export const UNIT = 10;
const KX = Math.cos((25.3 * Math.PI) / 180);
const C_LNG = (QATAR_BOUNDS.minLng + QATAR_BOUNDS.maxLng) / 2;
const C_LAT = (QATAR_BOUNDS.minLat + QATAR_BOUNDS.maxLat) / 2;

/** Equirectangular projection. x = east, y = north (flip y for world z). */
export function project(lng: number, lat: number): { x: number; y: number } {
  return { x: (lng - C_LNG) * KX * UNIT, y: (lat - C_LAT) * UNIT };
}

export const OUTLINE_XY: [number, number][] = QATAR_OUTLINE.map(([lng, lat]) => {
  const p = project(lng, lat);
  return [p.x, p.y];
});

/** Top surface height of the extruded land. */
export const TOP_Y = 0.43;

export type Pt = { id: string; x: number; y: number };

/* ---------- farms ---------- */

export const FARM_PTS: Pt[] = farms.map((f) => ({ id: f.id, ...project(f.lng, f.lat) }));
export const HERO_IDX = Math.max(0, farms.findIndex((f) => f.id === HERO_FARM_ID));
export const HERO_PT = FARM_PTS[HERO_IDX];
/** Farms appear in this order (the hero farm is already there as the greenhouse). */
export const FARM_ORDER = FARM_PTS.map((_, i) => i).filter((i) => i !== HERO_IDX);
export const farmAppearAt = (i: number) => FARMS_IN.start + Math.max(0, FARM_ORDER.indexOf(i)) * FARMS_IN.step;

/* ---------- hub ---------- */

/** The Al Khor hub with its grading station (the pilot site). Position is illustrative. */
export const HUB = { name: "Al Khor hub", ...project(51.49, 25.68) };

/* ---------- buyers ---------- */

export const EST_PTS: Pt[] = establishments.map((e) => ({ id: e.id, ...project(e.lng, e.lat) }));

const allMatches = [...matches, ...networkMatches];
const estIndex = (id: string) => establishments.findIndex((e) => e.id === id);

/** Buyers that receive a batch in the story, active (hero farm) buyers first. */
const heroBuyers = matches.map((m) => estIndex(m.establishmentId));
const otherBuyers = [...new Set(networkMatches.map((m) => estIndex(m.establishmentId)))].filter((i) => !heroBuyers.includes(i));
export const ROUTED_BUYERS = [...new Set([...heroBuyers, ...otherBuyers])].filter((i) => i >= 0);

export type Buyer = {
  /** Open shortage in kg across all crops once every route has arrived. */
  remainingKg: number;
  remainingText: string;
  hasShortage: boolean;
  /** When the amber dot goes out (all shortage filled); null = stays. */
  amberOffAt: number | null;
};

export const BUYERS: Buyer[] = establishments.map((e, i) => {
  const rem = e.shortages.map((s) => {
    const got = allMatches
      .filter((m) => estIndex(m.establishmentId) === i && m.crop === s.crop)
      .reduce((a, m) => a + m.kg, 0);
    return { crop: s.crop, kg: Math.max(0, s.kgNeeded - got) };
  });
  const open = rem.filter((r) => r.kg > 0).sort((a, b) => b.kg - a.kg);
  const arrive = ROUTED_BUYERS.indexOf(i);
  return {
    remainingKg: open.reduce((a, r) => a + r.kg, 0),
    remainingText: open.length ? `short ${open[0].kg} kg ${cropLabel[open[0].crop].singular.toLowerCase()}` : "",
    hasShortage: e.shortages.length > 0,
    amberOffAt: open.length || arrive < 0 ? null : DELIVER.start + arrive * DELIVER.step + DELIVER.dur,
  };
});
export const buyerAppearAt = (i: number) => BUYERS_IN.start + i * BUYERS_IN.step;
/** The buyer still short at the end: the one with the largest open shortage. */
export const SHORT_BUYER = BUYERS.reduce((best, b, i) => (b.remainingKg > (BUYERS[best]?.remainingKg ?? 0) ? i : best), -1);

/* ---------- routes ---------- */

export type RouteDef = {
  id: string;
  from: { x: number; y: number };
  to: { x: number; y: number };
  /** The hero farm's own surplus: drawn in field green. */
  active: boolean;
  start: number;
  dur: number;
};

const feedFarms = [HERO_IDX, ...farms.map((_, i) => i).filter((i) => i !== HERO_IDX)].filter(
  (i) => (forecasts.find((f) => f.farmId === farms[i].id)?.surplusKg ?? 0) > 0,
);

export const ROUTES: RouteDef[] = [
  ...feedFarms.map((fi, k) => ({
    id: `feed-${farms[fi].id}`,
    from: FARM_PTS[fi],
    to: HUB,
    active: fi === HERO_IDX,
    start: FEED.start + k * FEED.step,
    dur: FEED.dur,
  })),
  ...ROUTED_BUYERS.map((bi, k) => ({
    id: `deliver-${establishments[bi].id}`,
    from: HUB,
    to: EST_PTS[bi],
    active: heroBuyers.includes(bi),
    start: DELIVER.start + k * DELIVER.step,
    dur: DELIVER.dur,
  })),
];

/** Arrival time of the first route into a buyer (null = never in the story). */
export const buyerArriveAt = (i: number): number | null => {
  const r = ROUTES.find((x) => x.id === `deliver-${establishments[i].id}`);
  return r ? r.start + r.dur : null;
};
export const feedFarmIndexes = feedFarms;

/* ---------- greenhouse (local metres; the group is scaled by GH_SCALE) ---------- */

export const GH_SCALE = 0.2;
export const GH = { halfW: 3, halfL: 4.5, h: 2.8 };
export const ROW_X = [-1.8, 0, 1.8];
/** Field nodes sit in the aisles beside the rows. The first one carries the readout. */
export const NODE_LOCAL: [number, number][] = [
  [0.9, 2.6],
  [-0.9, -0.9],
  [0.9, -3.4],
];
export const NODE_SCALE = 2;

/* ---------- labels ---------- */

export type LabelSide = "top" | "topLeft" | "right";
export type LabelDef = {
  id: "readout" | "farm" | "hub" | "short";
  /** World point [x, y, z] the label is anchored to. */
  point: [number, number, number];
  side: LabelSide;
  /** Fade in window and optional fade out window, in seconds. */
  show: [number, number];
  hide?: [number, number];
  /** Half the label width in px: the driver keeps the label inside the canvas. */
  halfWidth?: number;
};

export const LABELS: LabelDef[] = [
  {
    id: "readout",
    point: [HERO_PT.x + NODE_LOCAL[0][0] * GH_SCALE, TOP_Y + (0.3 + 1.12 * NODE_SCALE + 0.12) * GH_SCALE, -HERO_PT.y + NODE_LOCAL[0][1] * GH_SCALE],
    side: "top",
    show: READOUT_IN,
    hide: READOUT_OUT,
    halfWidth: 144,
  },
  { id: "farm", point: [HERO_PT.x, TOP_Y, -HERO_PT.y], side: "topLeft", show: [6.0, 6.6] },
  { id: "hub", point: [HUB.x, TOP_Y, -HUB.y], side: "right", show: [7.0, 7.6] },
  ...(SHORT_BUYER >= 0
    ? [{ id: "short" as const, point: [EST_PTS[SHORT_BUYER].x, TOP_Y, -EST_PTS[SHORT_BUYER].y] as [number, number, number], side: "right" as const, show: [10.6, 11.2] as [number, number] }]
    : []),
];
