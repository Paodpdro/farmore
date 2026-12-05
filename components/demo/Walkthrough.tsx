"use client";

import { useCallback, useEffect, useRef, useState, type Dispatch, type RefObject } from "react";
import { motion } from "framer-motion";
import { demoScript } from "@/lib/mock-data";
import { motion as motionTokens } from "@/lib/tokens";
import type { DemoReducerAction } from "./state";

const LEAD_MS = 600; // let the viewer see the "before" state first
const ACTION_LAG_MS = 500; // ring arrives, then the action fires
const OUTRO_MS = 3200;

/** Auto-drives demoScript. Returns play/stop; stop() is safe to call any time. */
export function useWalkthrough(dispatch: Dispatch<DemoReducerAction>, pausedRef: RefObject<boolean>) {
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const stoppedAt = useRef(0);

  const clear = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  }, []);

  const stop = useCallback(() => {
    clear();
    stoppedAt.current = Date.now();
    dispatch({ type: "stop" });
  }, [clear, dispatch]);

  const play = useCallback(() => {
    // A pointerdown/keydown that just interrupted playback must not restart it via the same click.
    if (Date.now() - stoppedAt.current < 500) return;
    clear();
    dispatch({ type: "start" });
    demoScript.forEach((step, i) => {
      timers.current.push(setTimeout(() => dispatch({ type: "setStep", index: i }), LEAD_MS + step.atMs));
      timers.current.push(
        setTimeout(
          () => {
            dispatch(step.action);
            if (step.action.type === "streamReadings" && pausedRef.current) {
              dispatch({ type: "setSensorT", t: step.action.untilT });
            }
          },
          LEAD_MS + step.atMs + (pausedRef.current ? 150 : ACTION_LAG_MS),
        ),
      );
    });
    const last = demoScript[demoScript.length - 1].atMs;
    timers.current.push(setTimeout(() => dispatch({ type: "stop" }), LEAD_MS + last + OUTRO_MS));
  }, [clear, dispatch, pausedRef]);

  useEffect(() => clear, [clear]);

  return { play, stop, clear };
}

type Rect = { x: number; y: number; w: number; h: number };

/** Animated ring + fake cursor that glides to the element with `targetId`. */
export function Highlight({
  frameRef,
  targetId,
  active,
  instant,
  depKey,
}: {
  frameRef: RefObject<HTMLElement | null>;
  targetId: string | null;
  active: boolean;
  instant: boolean;
  depKey: string;
}) {
  const [rect, setRect] = useState<Rect | null>(null);

  useEffect(() => {
    if (!active || !targetId) return;
    const measure = () => {
      const frame = frameRef.current;
      const el = document.getElementById(targetId);
      if (!frame || !el) return;
      const f = frame.getBoundingClientRect();
      const r = el.getBoundingClientRect();
      setRect({ x: r.left - f.left - 4, y: r.top - f.top - 4, w: r.width + 8, h: r.height + 8 });
    };
    const t1 = setTimeout(measure, 40);
    const t2 = setTimeout(measure, 350); // after tab content mounts / settles
    window.addEventListener("resize", measure);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      window.removeEventListener("resize", measure);
    };
  }, [active, targetId, depKey, frameRef]);

  if (!active || !rect) return null;
  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none absolute left-0 top-0 z-30 rounded-lg border-2 border-primary bg-primary/5 shadow-[0_0_0_4px] shadow-primary/15"
      initial={false}
      animate={{ x: rect.x, y: rect.y, width: rect.w, height: rect.h }}
      transition={instant ? { duration: 0 } : { duration: 0.9, ease: motionTokens.ease }}
    >
      <svg
        width="22"
        height="22"
        viewBox="0 0 22 22"
        className="absolute -bottom-4 -right-3 drop-shadow"
      >
        <path d="M3 2l14 7-6 2-2 6z" className="fill-ink stroke-white" strokeWidth={1.5} strokeLinejoin="round" />
      </svg>
    </motion.div>
  );
}
