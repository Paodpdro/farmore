"use client";

import { useEffect, useRef, useState } from "react";
import { animate, useInView } from "framer-motion";
import { useMotionPaused } from "./MotionProvider";

/**
 * A number that counts up the first time it scrolls into view, and eases to
 * new values after that. Shows the final value straight away when motion is
 * paused or reduced. The rendered text is the final value for screen readers.
 */
export function CountUp({
  value,
  decimals = 0,
  duration = 1.4,
  className,
}: {
  value: number;
  decimals?: number;
  duration?: number;
  className?: string;
}) {
  const paused = useMotionPaused();
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const [shown, setShown] = useState(0);
  const from = useRef(0);

  useEffect(() => {
    if (!inView) return;
    if (paused) {
      from.current = value;
      return;
    }
    const c = animate(from.current, value, {
      duration,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => setShown(v),
      onComplete: () => {
        from.current = value;
      },
    });
    return () => {
      from.current = value;
      c.stop();
    };
  }, [inView, paused, value, duration]);

  const fmt = (v: number) => v.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  return (
    <span ref={ref} className={className}>
      <span aria-hidden="true" className="tabular-nums">{fmt(paused ? value : inView ? shown : 0)}</span>
      <span className="sr-only">{fmt(value)}</span>
    </span>
  );
}
