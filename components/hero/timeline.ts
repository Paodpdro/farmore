/** Story timeline (seconds). One cycle = CYCLE; everything is a pure function of t. */
export const CYCLE = 17;
/** Time shown as the static final frame (network view, all arcs green, label visible). */
export const STATIC_T = 15.6;
export const FADE_START = 16;

export const CAM_IN: [number, number] = [0.2, 2.8];
export const CAM_OUT: [number, number] = [9.4, 12.0];
export const SENSOR_IN: [number, number] = [1.8, 2.5];
export const PULSE_START = 2.4;
export const LABEL_IN: [number, number] = [3.0, 3.9];
export const LABEL_OUT: [number, number] = [10.0, 10.8];

export const HERO_ARC = { start: 5.6, step: 0.4, dur: 2.2 };
export const NET_ARC = { start: 10.4, step: 0.4, dur: 2.0 };
/** Establishments turn terracotta this long before their arc starts. */
export const LIGHT_LEAD = 0.8;

export const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
export const seg = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
export const ease = (x: number) => x * x * (3 - 2 * x);
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
