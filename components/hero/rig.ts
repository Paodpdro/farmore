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
  /** view shift on the finished map, as a fraction of the canvas size (+x moves the scene right, +y down) */
  shiftX: number;
  shiftY: number;
  /** view shift for the opening farm shot (keeps the farm clear of the headline) */
  startShiftX: number;
  startShiftY: number;
  /** per-farm DOM labels the scene positions each frame */
  labels: (HTMLElement | null)[];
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
    shiftX: 0,
    shiftY: 0,
    startShiftX: 0,
    startShiftY: 0,
    labels: [],
    invalidate: null,
  };
}
