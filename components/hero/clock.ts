import { CYCLE, END } from "./timeline";

/**
 * Story clock. Plays 0 → END, holds on the network frame, fades, and loops.
 * Paused (site toggle or reduced motion) sits on the final frame.
 */
export class SceneClock {
  t: number;
  constructor(paused: boolean) {
    this.t = paused ? END : 0;
  }
  advance(dt: number) {
    this.t += Math.min(dt, 0.1);
    if (this.t >= CYCLE) this.t -= CYCLE;
  }
}
