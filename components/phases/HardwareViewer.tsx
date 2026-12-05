"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { useMotionPaused } from "@/components/shell";
import { CanvasBoundary } from "@/components/hero/CanvasBoundary";
import { FieldNodeDrawing, GradingStationDrawing } from "./drawings";
import { useWebGL } from "./webgl";
import type { Device } from "./HardwareCanvas";

const HardwareCanvas = dynamic(() => import("./HardwareCanvas"), { ssr: false });

type Props = {
  device: Device;
  highlight: string | null;
  onPart: (id: string | null) => void;
  label: string;
  className?: string;
  children?: ReactNode;
};

/**
 * Viewer for one device. Shows the line drawing first (and for good when WebGL is
 * missing or fails), then crossfades to the 3D model once it is in view and ready.
 * Only the open phase mounts a viewer, so there is never more than one canvas.
 */
export function HardwareViewer({ device, highlight, onPart, label, className = "" }: Props) {
  const paused = useMotionPaused();
  const webgl = useWebGL();
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.1 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const onReady = useCallback(() => setReady(true), []);
  const onError = useCallback(() => setFailed(true), []);

  // Mount the canvas while in view; unmounting when scrolled away frees the GPU context.
  const showCanvas = webgl === true && inView && !failed;
  const canvasShown = showCanvas && ready;
  const Drawing = device === "field-node" ? FieldNodeDrawing : GradingStationDrawing;

  return (
    <div
      ref={ref}
      role="img"
      aria-label={label}
      data-testid={`hardware-viewer-${device}`}
      data-renderer={canvasShown ? "webgl" : "drawing"}
      className={`relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-line bg-surface-200 ${className}`}
    >
      <div
        className={`absolute inset-0 flex items-center justify-center p-6 transition-opacity duration-[400ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${canvasShown ? "pointer-events-none opacity-0" : "opacity-100"}`}
      >
        <Drawing highlight={highlight} onPart={onPart} className="h-full w-full" />
      </div>
      {showCanvas ? (
        <div
          className={`absolute inset-0 transition-opacity duration-[400ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${canvasShown ? "opacity-100" : "opacity-0"}`}
          style={{ cursor: paused ? "default" : "grab" }}
        >
          <CanvasBoundary onError={onError}>
            <HardwareCanvas device={device} highlight={highlight} interactive={!paused} onReady={onReady} onError={onError} />
          </CanvasBoundary>
        </div>
      ) : null}
      {canvasShown && !paused ? (
        <p className="fm-caption pointer-events-none absolute bottom-3 left-4">Drag to rotate</p>
      ) : null}
    </div>
  );
}
