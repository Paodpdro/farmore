"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, useSyncExternalStore, type PointerEvent } from "react";
import { Eye, EyeOff, Move3d } from "lucide-react";
import { useMotionPaused } from "@/components/shell";
import { CanvasBoundary } from "@/components/hero/CanvasBoundary";
import { MODULE_CONFIRM, MODULE_PARTS, type ModulePartId } from "./module-parts";
import type { ModuleRig } from "./ModuleCanvas";

const ModuleCanvas = dynamic(() => import("./ModuleCanvas"), { ssr: false });

let webglCache: boolean | null = null;
function detectWebGL(): boolean {
  if (webglCache !== null) return webglCache;
  try {
    const c = document.createElement("canvas");
    const gl = c.getContext("webgl2") || c.getContext("webgl");
    webglCache = !!gl;
    (gl as WebGLRenderingContext | null)?.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    webglCache = false;
  }
  return webglCache;
}
const noop = () => () => {};
const getNull = () => null;

/**
 * Interactive 3D model of the Farmore module. Lazy-loaded when near the viewport; a static render shows
 * while it loads and on devices without WebGL. Auto-sway stops under Pause motion / reduced motion.
 */
export function ModuleViewer() {
  const paused = useMotionPaused();
  const webgl = useSyncExternalStore(noop, detectWebGL, getNull);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const [near, setNear] = useState(false);
  const [inView, setInView] = useState(false);
  const [exploded, setExploded] = useState(false);
  const [active, setActive] = useState<ModulePartId | null>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const rig = useRef<ModuleRig>({ dragYaw: 0, dragPitch: 0, dragging: false });
  const last = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const el = boxRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const ioNear = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "400px" });
    const ioIn = new IntersectionObserver(([e]) => setInView(e.isIntersecting));
    ioNear.observe(el);
    ioIn.observe(el);
    return () => {
      ioNear.disconnect();
      ioIn.disconnect();
    };
  }, []);

  const use3d = webgl === true && !failed && near;
  const part = MODULE_PARTS.find((p) => p.id === active) ?? null;
  /** selecting a part inside the case opens the module so it can be seen */
  const select = (id: ModulePartId) => {
    setActive((a) => (a === id ? null : id));
    if (id !== "camera" && id !== "led") setExploded(true);
  };

  const onDown = (e: PointerEvent) => {
    if ((e.target as HTMLElement).closest("button")) return;
    last.current = { x: e.clientX, y: e.clientY };
    rig.current.dragging = true;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onMove = (e: PointerEvent) => {
    if (!last.current) return;
    const r = rig.current;
    r.dragYaw = Math.max(-1.3, Math.min(1.3, r.dragYaw + (e.clientX - last.current.x) * 0.008));
    r.dragPitch = Math.max(-0.2, Math.min(0.35, r.dragPitch + (e.clientY - last.current.y) * 0.004));
    last.current = { x: e.clientX, y: e.clientY };
    r.invalidate?.();
  };
  const onUp = () => {
    last.current = null;
    rig.current.dragging = false;
  };

  return (
    <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
      <div>
        <div
          ref={boxRef}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          className="relative aspect-[4/3] w-full cursor-grab touch-pan-y select-none overflow-hidden rounded-lg bg-linear-to-b from-white to-primary-tint active:cursor-grabbing"
          role="group"
          aria-label="3D model of the Farmore module. Drag to rotate. Use the numbered buttons to read about each part."
        >
          {/* static render: while loading and without WebGL */}
          <picture className={`pointer-events-none absolute inset-0 transition-opacity duration-700 ${use3d && ready ? "opacity-0" : "opacity-100"}`}>
            <img
              src={exploded ? "/module/module-exploded.webp" : "/module/module-closed.webp"}
              alt={exploded ? "The Farmore module with its lid lifted and parts separated." : "The Farmore module: a compact box with a camera on the lid."}
              className="size-full object-contain"
            />
          </picture>
          {use3d ? (
            <CanvasBoundary onError={() => setFailed(true)}>
              <ModuleCanvas
                rig={rig}
                exploded={exploded}
                active={active}
                onSelect={select}
                animate={inView && !paused}
                onReady={() => setReady(true)}
              />
            </CanvasBoundary>
          ) : null}
          <p className="pointer-events-none absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-sm bg-white/80 px-2 py-1 text-sm text-ink-secondary">
            <Move3d size={16} strokeWidth={1.5} aria-hidden="true" /> Drag to rotate
          </p>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            aria-pressed={exploded}
            onClick={() => setExploded((x) => !x)}
            className="inline-flex min-h-12 items-center gap-2 rounded-md border border-primary px-5 text-lg font-medium text-primary transition-colors hover:bg-primary-tint aria-pressed:bg-primary aria-pressed:text-white"
          >
            {exploded ? <EyeOff size={18} strokeWidth={1.5} aria-hidden="true" /> : <Eye size={18} strokeWidth={1.5} aria-hidden="true" />}
            {exploded ? "Close the module" : "Look inside"}
          </button>
          <p className="text-base text-ink-secondary">
            {MODULE_CONFIRM.map((c) => `[confirm: ${c}]`).join(" ")}
          </p>
        </div>
      </div>

      <div>
        <ol className="space-y-1">
          {MODULE_PARTS.map((p) => {
            const sel = active === p.id;
            return (
              <li key={p.id}>
                <button
                  type="button"
                  aria-pressed={sel}
                  onClick={() => select(p.id)}
                                    className={`flex min-h-12 w-full flex-wrap items-baseline gap-x-2 rounded-sm border-l-2 px-3 py-1.5 text-left text-lg transition-colors ${
                    sel ? "border-primary bg-white text-ink" : "border-transparent text-ink-secondary hover:text-ink"
                  }`}
                >
                  <span className="text-sm tabular-nums text-primary">{p.n}</span>
                  <span>{p.name}</span>
                  {p.confirm ? <span className="text-base text-ink-secondary">[confirm: {p.confirm}]</span> : null}
                </button>
              </li>
            );
          })}
        </ol>
        <p aria-live="polite" className="mt-4 min-h-14 border-t border-line pt-4 text-lg text-ink">
          {part ? (
            <>
              <span className="font-medium">{part.name}:</span> {part.line}
            </>
          ) : (
            <span className="text-ink-secondary">Tap a number on the model, or a part here.</span>
          )}
        </p>
      </div>
    </div>
  );
}
