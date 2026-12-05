import { QATAR_BOUNDS, QATAR_OUTLINE_COARSE } from "@/lib/qatar-geo-lite";
import { establishments, farms, HERO_FARM_ID } from "@/lib/mock-data";

/** World units per degree of latitude. */
export const UNIT = 10;
const KX = Math.cos((25.3 * Math.PI) / 180);
const C_LNG = (QATAR_BOUNDS.minLng + QATAR_BOUNDS.maxLng) / 2;
const C_LAT = (QATAR_BOUNDS.minLat + QATAR_BOUNDS.maxLat) / 2;

/** Equirectangular projection. x = east, y = north (flip y for world z). */
export function project(lng: number, lat: number): { x: number; y: number } {
  return { x: (lng - C_LNG) * KX * UNIT, y: (lat - C_LAT) * UNIT };
}

/** Coarse outline of the main peninsula, in world units (fallback map, field placement). */
export const OUTLINE_XY: [number, number][] = QATAR_OUTLINE_COARSE.map(([lng, lat]) => {
  const p = project(lng, lat);
  return [p.x, p.y];
});

/**
 * Key places, labelled on the finished map. Coordinates: town centres.
 * East-coast names sit left of their dot (over land) so farm labels can use the sea beside the coast.
 */
export const PLACES = [
  { name: "Al Ruwais", lng: 51.2147, lat: 26.1408, side: "right" },
  { name: "Al Khor", lng: 51.5058, lat: 25.6839, side: "left" },
  { name: "Lusail", lng: 51.4904, lat: 25.4207, side: "left" },
  { name: "Dukhan", lng: 50.7856, lat: 25.4248, side: "right" },
  { name: "Doha", lng: 51.531, lat: 25.2854, side: "left" },
  { name: "Al Wakrah", lng: 51.6034, lat: 25.1715, side: "left" },
  { name: "Mesaieed", lng: 51.5493, lat: 24.9909, side: "left" },
].map((pl) => ({ ...pl, side: pl.side as "left" | "right", ...project(pl.lng, pl.lat) }));

/** Top surface height of the extruded land. */
export const TOP_Y = 0.43;

export type Pt = { id: string; x: number; y: number };
export const FARM_PTS: Pt[] = farms.map((f) => ({ id: f.id, ...project(f.lng, f.lat) }));
export const EST_PTS: Pt[] = establishments.map((e) => ({ id: e.id, ...project(e.lng, e.lat) }));
export const HERO_IDX = Math.max(0, farms.findIndex((f) => f.id === HERO_FARM_ID));
export const HERO_PT = FARM_PTS[HERO_IDX];

export type LabelSide = "left" | "right" | "top";
export type LabelPlace = { side: LabelSide; dy: number };

/**
 * Where each farm's label sits relative to its pin, so labels in the same
 * farming cluster don't collide: west of the 1.0 meridian -> left, east -> right,
 * the northernmost farm -> on top. Close neighbours on the same side get
 * nudged apart vertically (dy, px).
 */
export const LABEL_PLACE: LabelPlace[] = (() => {
  const north = FARM_PTS.reduce((a, b) => (b.y > a.y ? b : a));
  const place: LabelPlace[] = FARM_PTS.map((p) => ({ side: p.id === north.id ? "top" : p.x < 1.0 ? "left" : "right", dy: 0 }));
  for (let i = 0; i < FARM_PTS.length; i++) {
    for (let j = i + 1; j < FARM_PTS.length; j++) {
      if (place[i].side !== place[j].side || place[i].side === "top") continue;
      const dyWorld = FARM_PTS[i].y - FARM_PTS[j].y;
      if (Math.abs(dyWorld) < 1.1) {
        const up = dyWorld > 0 ? i : j;
        const down = up === i ? j : i;
        place[up].dy -= 15;
        place[down].dy += 15;
      }
    }
  }
  return place;
})();

/** Order pins pop in: the hero farm first, then north to south. */
export const POP_ORDER: number[] = (() => {
  const rest = FARM_PTS.map((_, i) => i).filter((i) => i !== HERO_IDX).sort((a, b) => FARM_PTS[b].y - FARM_PTS[a].y);
  const order = new Array<number>(FARM_PTS.length);
  [HERO_IDX, ...rest].forEach((fi, k) => (order[fi] = k));
  return order;
})();

/** Deterministic pseudo-random in [0, 1). */
export function rand(i: number, seed = 1) {
  const x = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453;
  return x - Math.floor(x);
}

export function insidePolygon(x: number, y: number) {
  let inside = false;
  for (let i = 0, j = OUTLINE_XY.length - 1; i < OUTLINE_XY.length; j = i++) {
    const [xi, yi] = OUTLINE_XY[i];
    const [xj, yj] = OUTLINE_XY[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
