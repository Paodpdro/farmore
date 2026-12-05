/**
 * Story timeline (seconds). The story plays, holds on the network frame, fades out and loops.
 * Everything on screen is a pure function of the clock `t`, and every transition
 * uses the one system curve cubic-bezier(0.22, 1, 0.36, 1).
 */

export const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
export const seg = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/** CSS-style cubic-bezier easing, solved for x with Newton steps and a bisection fallback. */
function cubicBezier(x1: number, y1: number, x2: number, y2: number) {
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;
  const sx = (s: number) => ((ax * s + bx) * s + cx) * s;
  const sy = (s: number) => ((ay * s + by) * s + cy) * s;
  const dx = (s: number) => (3 * ax * s + 2 * bx) * s + cx;
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let s = x;
    for (let i = 0; i < 6; i++) {
      const e = sx(s) - x;
      if (Math.abs(e) < 1e-5) return sy(s);
      const d = dx(s);
      if (Math.abs(d) < 1e-6) break;
      s -= e / d;
    }
    let lo = 0;
    let hi = 1;
    s = x;
    for (let i = 0; i < 24; i++) {
      const e = sx(s) - x;
      if (Math.abs(e) < 1e-5) break;
      if (e > 0) hi = s;
      else lo = s;
      s = (lo + hi) / 2;
    }
    return sy(s);
  };
}

/** The Farmore curve (lib/tokens `motion.ease`). */
export const ease = cubicBezier(0.22, 1, 0.36, 1);

/** Time at which the story ends and the final frame holds. */
export const END = 11.8;
/** Hold on the network frame, then fade out and start again from the greenhouse. */
export const HOLD = 4;
export const FADE_OUT = 0.6;
export const FADE_IN = 0.5;
export const CYCLE = END + HOLD + FADE_OUT;

/** Scene opacity across the loop boundary (1 for most of the cycle). */
export function loopOpacity(t: number): number {
  if (t < FADE_IN) return ease(t / FADE_IN);
  if (t > END + HOLD) return 1 - ease(seg(t, END + HOLD, CYCLE));
  return 1;
}

/** Close-up on the greenhouse. */
export const NODE_IN = { start: 0.25, step: 0.22, dur: 0.7 };
export const READOUT_IN: [number, number] = [1.3, 1.9];
export const READOUT_OUT: [number, number] = [3.4, 3.9];

/** Camera pull-back (one eased move) and the greenhouse collapsing into a dot. */
export const PULL: [number, number] = [3.6, 8.4];
export const COLLAPSE: [number, number] = [0.3, 0.8]; // in eased pull progress

/** Network. */
export const FARMS_IN = { start: 5.4, step: 0.12, dur: 0.6 };
export const HUB_IN: [number, number] = [6.6, 7.2];
export const BUYERS_IN = { start: 7.0, step: 0.05, dur: 0.5 };
export const FEED = { start: 7.8, step: 0.12, dur: 1.1 };
export const DELIVER = { start: 9.0, step: 0.12, dur: 1.0 };

/** Caption steps: 1 Monitor · 2 Grade · 3 Route. */
export function stepAt(t: number): 1 | 2 | 3 {
  if (t < HUB_IN[0] - 0.4) return 1;
  if (t < FEED.start) return 2;
  return 3;
}
