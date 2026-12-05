import { QATAR_BOUNDS, QATAR_OUTLINE } from "@/lib/qatar-outline";
import { establishments, farms, HERO_FARM_ID, matches, networkMatches } from "@/lib/mock-data";
import { HERO_ARC, LIGHT_LEAD, NET_ARC } from "./timeline";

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
export const FARM_PTS: Pt[] = farms.map((f) => ({ id: f.id, ...project(f.lng, f.lat) }));
export const EST_PTS: Pt[] = establishments.map((e) => ({ id: e.id, ...project(e.lng, e.lat) }));
export const HERO_IDX = Math.max(0, farms.findIndex((f) => f.id === HERO_FARM_ID));
export const HERO_PT = FARM_PTS[HERO_IDX];

export type ArcDef = { id: string; farmIdx: number; estIdx: number; start: number; dur: number; hero: boolean };

const farmIdx = (id: string) => farms.findIndex((f) => f.id === id);
const estIdx = (id: string) => establishments.findIndex((e) => e.id === id);

export const ARCS: ArcDef[] = [
  ...matches.map((m, i) => ({
    id: m.id,
    farmIdx: farmIdx(m.farmId),
    estIdx: estIdx(m.establishmentId),
    start: HERO_ARC.start + i * HERO_ARC.step,
    dur: HERO_ARC.dur,
    hero: true,
  })),
  ...networkMatches.map((m, i) => ({
    id: m.id,
    farmIdx: farmIdx(m.farmId),
    estIdx: estIdx(m.establishmentId),
    start: NET_ARC.start + i * NET_ARC.step,
    dur: NET_ARC.dur,
    hero: false,
  })),
].filter((a) => a.farmIdx >= 0 && a.estIdx >= 0);

/** Per establishment: when it lights terracotta and when its first arc arrives (null = never in the story). */
export const EST_SCHEDULE: ({ lightAt: number; arriveAt: number } | null)[] = EST_PTS.map((_, i) => {
  const mine = ARCS.filter((a) => a.estIdx === i);
  if (!mine.length) return null;
  return {
    lightAt: Math.min(...mine.map((a) => a.start - LIGHT_LEAD)),
    arriveAt: Math.min(...mine.map((a) => a.start + a.dur)),
  };
});
