/**
 * Scroll story for the hero. `p` is scroll progress through the hero, 0..1.
 *   0.00  close-up of one farm, sensor pulsing
 *   0.40  pulled up and back: the surrounding fields
 *   0.86  the whole of Qatar as a tilted 3D map
 *   0.86+ map is interactive
 */
export const P_FIELDS = 0.4;
export const P_MAP = 0.86;
/** Pins pop in one by one from here, POP_STEP apart. */
export const PIN_START = 0.56;
export const PIN_STEP = 0.04;
export const PIN_DUR = 0.09;
/** Shortage markers (kitchens) fade in over this range. */
export const EST_IN: [number, number] = [0.78, 0.86];
/** Map controls appear from here (with hysteresis below). */
export const MAP_READY = 0.84;

export const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
export const seg = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
export const ease = (x: number) => x * x * (3 - 2 * x);
/** Smooth ease-out (no overshoot): pins and markers settle in calmly. */
export const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
/** Interpolate distances geometrically so the zoom feels even. */
export const expLerp = (a: number, b: number, k: number) => Math.exp(lerp(Math.log(a), Math.log(b), k));
export const damp = (cur: number, target: number, rate: number, dt: number) => lerp(cur, target, 1 - Math.exp(-rate * dt));
