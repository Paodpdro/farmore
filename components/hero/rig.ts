import type { Crop } from "@/lib/mock-data";

/**
 * Mutable state shared between the hero's DOM layer and the 3D scene.
 * The DOM writes it (scroll, filters, drag), the scene reads it every frame,
 * so scrolling never re-renders React.
 */
export type Rig = {
  /** scroll progress the page is at, 0..1 */
  target: number;
  /** progress the scene is showing (damped towards target) */
  p: number;
  /** motion paused / reduced motion: jump straight to the map, no pulsing */
  paused: boolean;
  filter: Crop | null;
  selected: string | null;
  /** user rotation / zoom on the finished map */
  orbitAz: number;
  orbitEl: number;
  zoom: number;
  /**
   * Screen space the map must keep clear on the finished map, as fractions of the canvas width:
   * the pinned headline on the left, the farm card on the right. The scene centres and sizes the
   * map (pins and labels included) in what is left.
   */
  safeLeft: number;
  safeRight: number;
  /** view shift for the opening farm shot (keeps the farm clear of the headline) */
  startShiftX: number;
  startShiftY: number;
  /** per-farm DOM labels the scene positions each frame */
  labels: (HTMLElement | null)[];
  /** place-name labels (towns), positioned by the scene on the finished map */
  places: (HTMLElement | null)[];
  /** overlay that fades the map's edges into the page, shown on the finished map */
  vignette: HTMLElement | null;
  /** request a frame when the render loop is idle */
  invalidate: (() => void) | null;
};

export const ORBIT_AZ_MAX = 0.45;
export const ORBIT_EL_MAX = 0.22;
export const ZOOM_MIN = 0.55;
export const ZOOM_MAX = 1.3;

export function createRig(): Rig {
  return {
    target: 0,
    p: 0,
    paused: false,
    filter: null,
    selected: null,
    orbitAz: 0,
    orbitEl: 0,
    zoom: 1,
    safeLeft: 0,
    safeRight: 0,
    startShiftX: 0,
    startShiftY: 0,
    labels: [],
    places: [],
    vignette: null,
    invalidate: null,
  };
}
