"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type PointerEvent as RPointerEvent } from "react";
import { Button, Chip, Eyebrow, Heading, Lede, useMotionPaused } from "@/components/shell";
import { useDemoStore } from "@/components/demo/store";
import {
  SAMPLE_LABEL,
  cropEmoji,
  cropLabel,
  cropOrder,
  establishments,
  farms,
  heroFarm,
  type Crop,
} from "@/lib/mock-data";
import { CanvasBoundary } from "./CanvasBoundary";
import { StaticFarm, StaticMap, MAP_BOX, mapPercent } from "./HeroFallback";
import { PinLabel } from "./PinLabel";
import { HERO_IDX, LABEL_PLACE } from "./scene-data";
import { COPY_OUT, MAP_READY, clamp01, ease, seg } from "./timeline";
import { createRig, ORBIT_AZ_MAX, ORBIT_EL_MAX, ZOOM_MAX, ZOOM_MIN } from "./rig";

const HeroCanvas = dynamic(() => import("./HeroCanvas"), { ssr: false });
const FarmCard = dynamic(() => import("./FarmCard"), { ssr: false });

/* ---------- client capabilities (null during SSR) ---------- */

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

function useMedia(q: string) {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia(q);
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => window.matchMedia(q).matches,
    () => false,
  );
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const BOB_STYLE = "@keyframes hero-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(5px)}}";
const SHORTAGE_COUNT = establishments.filter((e) => e.shortages.length).length;

export function Hero() {
  const paused = useMotionPaused();
  const webgl = useSyncExternalStore(noop, detectWebGL, getNull);
  const wide = useMedia("(min-width: 1024px)");
  const coarse = useMedia("(pointer: coarse)");
  const { showFarmInDemo } = useDemoStore();

  const rig = useRef(createRig());
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const cueRef = useRef<HTMLDivElement>(null);

  const [inView, setInView] = useState(false);
  const [mount, setMount] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [mapReady, setMapReady] = useState(false);
  const [filter, setFilter] = useState<Crop | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);

  const use3d = webgl === true && !failed;
  /** Scroll-driven story only with motion and WebGL; otherwise one screen with the finished map. */
  const scrolly = use3d && !paused;
  // until WebGL support is known, keep the map controls hidden so they never flash in
  const interactive = mapReady || (!scrolly && webgl !== null);

  /* ---------- keep the rig in sync with React state ---------- */
  useEffect(() => {
    const r = rig.current;
    r.paused = paused;
    r.filter = filter;
    r.selected = selected;
    r.zoom = zoom;
    r.startShiftX = wide ? 0.2 : 0;
    r.startShiftY = wide ? 0 : 0.16;
    const copyOnMap = !scrolly; // copy stays over the finished map
    if (wide) {
      r.shiftX = (copyOnMap ? 0.2 : 0) - (selected ? 0.17 : 0);
      r.shiftY = 0;
    } else {
      r.shiftX = -0.05; // the hero farm's label sits right of its pin; keep its badge on screen
      r.shiftY = (copyOnMap ? 0.2 : 0) - (selected ? 0.18 : 0);
    }
    if (!scrolly) r.target = 1;
    r.invalidate?.();
  }, [paused, filter, selected, zoom, wide, scrolly]);

  /* ---------- in view (render loop on/off, lazy mount) ---------- */
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!inView || mount || !use3d) return;
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (w.requestIdleCallback) {
      const id = w.requestIdleCallback(() => setMount(true), { timeout: 1200 });
      return () => w.cancelIdleCallback?.(id);
    }
    const id = window.setTimeout(() => setMount(true), 150);
    return () => window.clearTimeout(id);
  }, [inView, mount, use3d]);

  /* ---------- scroll -> progress ---------- */
  useEffect(() => {
    const copy = copyRef.current;
    const cue = cueRef.current;
    if (!scrolly) {
      if (copy) {
        copy.style.opacity = "1";
        copy.style.visibility = "visible";
      }
      return;
    }
    let raf = 0;
    let readyNow = false;
    const update = () => {
      raf = 0;
      const sec = sectionRef.current;
      const stage = stageRef.current;
      if (!sec || !stage) return;
      const rect = sec.getBoundingClientRect();
      const top = parseFloat(getComputedStyle(stage).top) || 0;
      const p = clamp01((top - rect.top) / Math.max(1, rect.height - stage.offsetHeight));
      rig.current.target = p;
      rig.current.invalidate?.();
      const c = 1 - ease(seg(p, COPY_OUT[0], COPY_OUT[1]));
      if (copy) {
        copy.style.opacity = c.toFixed(3);
        copy.style.visibility = c < 0.02 ? "hidden" : "visible";
      }
      if (cue) cue.style.opacity = (1 - seg(p, 0.02, 0.12)).toFixed(3);
      const next = readyNow ? p > MAP_READY - 0.05 : p > MAP_READY;
      if (next !== readyNow) {
        readyNow = next;
        setMapReady(next);
        if (!next) setSelected(null);
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [scrolly]);

  /* ---------- drag to rotate, pinch / ctrl+wheel to zoom ---------- */
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef({ az: 0, el: 0, zoom: 1, dist: 0, x: 0, y: 0 });
  const canRotate = interactive && !coarse;

  const onPointerDown = (e: RPointerEvent<HTMLDivElement>) => {
    if (!interactive || (e.target as HTMLElement).closest("button,a,[data-no-drag]")) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const r = rig.current;
    const pts = [...pointers.current.values()];
    gesture.current = {
      az: r.orbitAz,
      el: r.orbitEl,
      zoom: r.zoom,
      dist: pts.length === 2 ? Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) : 0,
      x: e.clientX,
      y: e.clientY,
    };
    if (e.pointerType === "mouse") e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: RPointerEvent<HTMLDivElement>) => {
    if (!pointers.current.has(e.pointerId)) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const r = rig.current;
    const g = gesture.current;
    const pts = [...pointers.current.values()];
    if (pts.length === 2 && g.dist > 0) {
      const d = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      r.zoom = clamp((g.zoom * g.dist) / d, ZOOM_MIN, ZOOM_MAX);
    } else if (pts.length === 1 && canRotate) {
      r.orbitAz = clamp(g.az - (e.clientX - g.x) * 0.004, -ORBIT_AZ_MAX, ORBIT_AZ_MAX);
      r.orbitEl = clamp(g.el + (e.clientY - g.y) * 0.003, -ORBIT_EL_MAX, ORBIT_EL_MAX);
    }
    r.invalidate?.();
  };
  const onPointerUp = (e: RPointerEvent<HTMLDivElement>) => {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size < 2) setZoom(rig.current.zoom);
  };

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey || !interactive) return;
      e.preventDefault();
      const r = rig.current;
      r.zoom = clamp(r.zoom * Math.exp(e.deltaY * 0.01), ZOOM_MIN, ZOOM_MAX);
      setZoom(r.zoom);
      r.invalidate?.();
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [interactive]);

  const zoomBy = (f: number) => setZoom((z) => clamp(z * f, ZOOM_MIN, ZOOM_MAX));
  const resetView = () => {
    const r = rig.current;
    r.orbitAz = 0;
    r.orbitEl = 0;
    setZoom(1);
    setSelected(null);
    r.invalidate?.();
  };

  /* ---------- card ---------- */
  const select = useCallback((id: string) => setSelected((cur) => (cur === id ? null : id)), []);
  useEffect(() => {
    if (!selected) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected]);
  const applyFilter = (c: Crop | null) => {
    setFilter(c);
    // a filtered-out farm can't stay selected
    if (c && selected && farms.find((f) => f.id === selected)?.crop !== c) setSelected(null);
  };

  const toEnd = () => {
    const sec = sectionRef.current;
    const stage = stageRef.current;
    if (!sec || !stage) return;
    const top = sec.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + (sec.offsetHeight - stage.offsetHeight) * 0.97, behavior: "smooth" });
  };

  const onReady = useCallback(() => setReady(true), []);
  const onError = useCallback(() => setFailed(true), []);
  const canvasShown = use3d && mount && ready;

  const description =
    `Interactive map of Qatar. It opens on ${heroFarm.name} in ${heroFarm.area}, a farm with one field sensor, ` +
    `then zooms out to show ${farms.length} sample farms and ${SHORTAGE_COUNT} kitchens that are short on produce. ` +
    `Each farm has a button showing its crop and kilograms available.`;

  const visibleFarms = farms.map((f) => filter === null || f.crop === filter);

  return (
    <section
      id="top"
      ref={sectionRef}
      aria-label="Farmore: from one farm to all of Qatar"
      className="relative bg-bg"
      style={scrolly ? { height: "330vh" } : undefined}
    >
      <style>{BOB_STYLE}</style>
      <div
        ref={stageRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        className={`isolate overflow-hidden bg-bg ${scrolly ? "sticky top-16" : "relative"} h-[calc(100svh-4rem)] min-h-[560px] ${
          interactive && canRotate ? "cursor-grab active:cursor-grabbing" : ""
        }`}
        style={{ touchAction: interactive ? "pan-y" : "auto" }}
      >
        {/* ---------- visual ---------- */}
        <div aria-hidden="true" className="absolute inset-0">
          {use3d ? (
            <>
              {scrolly ? (
                <StaticFarm className={`absolute inset-0 h-full w-full transition-opacity duration-700 ${canvasShown ? "opacity-0" : "opacity-100"}`} />
              ) : null}
              {mount ? (
                <div className={`absolute inset-0 transition-opacity duration-700 ${canvasShown ? "opacity-100" : "opacity-0"}`}>
                  <CanvasBoundary onError={onError}>
                    <HeroCanvas rig={rig} active={!paused && inView} onReady={onReady} onError={onError} />
                  </CanvasBoundary>
                </div>
              ) : null}
            </>
          ) : null}
        </div>

        {/* static map: loading state when motion is paused, and the no-WebGL version */}
        {!scrolly && !canvasShown ? (
          <div className="absolute inset-0 flex items-end justify-center bg-sea pb-16 lg:items-center lg:justify-end lg:pb-0 lg:pr-[6%]">
            <div className="relative h-[58%] lg:h-[84%]" style={{ aspectRatio: `${MAP_BOX.w} / ${MAP_BOX.h}` }}>
              <StaticMap className="absolute inset-0 h-full w-full" visibleFarms={visibleFarms} />
              {!use3d
                ? farms.map((f, i) =>
                    visibleFarms[i] ? (
                      <PinLabel
                        key={f.id}
                        farm={f}
                        hero={i === HERO_IDX}
                        place={LABEL_PLACE[i]}
                        selected={selected === f.id}
                        interactive
                        onSelect={select}
                        style={{ left: `${mapPercent(i).left}%`, top: `${mapPercent(i).top}%` }}
                      />
                    ) : null,
                  )
                : null}
            </div>
          </div>
        ) : null}

        {/* 3D pin labels, positioned by the scene */}
        {use3d ? (
          <div className="pointer-events-none absolute inset-0 z-10">
            {farms.map((f, i) => (
              <PinLabel
                key={f.id}
                farm={f}
                hero={i === HERO_IDX}
                place={LABEL_PLACE[i]}
                selected={selected === f.id}
                interactive={interactive && canvasShown && visibleFarms[i]}
                onSelect={select}
                anchorRef={(el) => {
                  rig.current.labels[i] = el;
                }}
              />
            ))}
          </div>
        ) : null}

        {/* ---------- copy ---------- */}
        <div ref={copyRef} className="pointer-events-none absolute inset-0 z-20">
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-[62%] bg-linear-to-b from-bg via-bg/85 to-transparent lg:inset-y-0 lg:left-0 lg:right-auto lg:h-auto lg:w-[60%] lg:bg-linear-to-r lg:via-bg/75"
          />
          <div className="relative mx-auto flex h-full w-full max-w-[1200px] flex-col px-5 pt-8 md:px-8 lg:justify-center lg:pb-16 lg:pt-0">
            <div className="pointer-events-auto max-w-[34rem]">
              <Eyebrow>Farmore · Qatar</Eyebrow>
              <Heading as="h1" size="xl" text="Grow what Qatar needs." emphasis="needs." className="mt-4 lg:mt-5" />
              <Lede className="mt-4 text-lg lg:mt-5 lg:text-xl">Sensors predict each harvest, so surplus reaches kitchens running short.</Lede>
              <div className="mt-6 flex flex-wrap items-center gap-3 lg:mt-8">
                <Button variant="primary" size="lg" href="#demo">
                  Watch the live demo
                </Button>
                <Button variant="secondary" size="lg" href="#contact" className="bg-bg/70">
                  Partner with us
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* scroll cue */}
        {scrolly ? (
          <div ref={cueRef} className="absolute inset-x-0 bottom-5 z-20 flex justify-center">
            <button
              type="button"
              onClick={toEnd}
              className="inline-flex items-center gap-2 rounded-full border border-line bg-bg/85 px-4 py-2 font-sans text-sm font-medium text-ink shadow-sm backdrop-blur hover:border-primary"
            >
              Scroll to zoom out
              <span aria-hidden="true" className="inline-block" style={{ animation: "hero-bob 2.4s ease-in-out infinite" }}>
                ↓
              </span>
            </button>
          </div>
        ) : null}

        {/* ---------- map controls ---------- */}
        <div
          className={`pointer-events-none absolute inset-0 z-30 transition-opacity duration-500 ${interactive ? "opacity-100" : "opacity-0"}`}
          aria-hidden={!interactive}
        >
          <div className="absolute inset-x-0 top-3 flex justify-start overflow-x-auto px-3 lg:left-auto lg:right-6 lg:top-5 lg:justify-end lg:px-0">
            <div role="group" aria-label="Show farms by crop" className="pointer-events-auto flex gap-1.5 rounded-full border border-line bg-white/85 p-1 shadow-sm backdrop-blur">
              {([null, ...cropOrder] as (Crop | null)[]).map((c) => {
                const on = filter === c;
                return (
                  <button
                    key={c ?? "all"}
                    type="button"
                    tabIndex={interactive ? 0 : -1}
                    aria-pressed={on}
                    onClick={() => applyFilter(c)}
                    className={`whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${
                      on ? "bg-ink text-on-ink" : "text-ink-muted hover:bg-bg hover:text-ink"
                    }`}
                  >
                    {c ? (
                      <>
                        <span aria-hidden="true">{cropEmoji[c]} </span>
                        <span className="capitalize">{cropLabel[c].plural}</span>
                      </>
                    ) : (
                      "All"
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="absolute bottom-3 left-3 flex flex-col items-start gap-2 lg:bottom-5 lg:left-auto lg:right-6 lg:items-end">
            <Chip tone="neutral" dot className="pointer-events-auto border border-line bg-white/85">
              {SAMPLE_LABEL}
            </Chip>
            <ul aria-label="Legend" className="pointer-events-auto flex flex-wrap gap-x-4 gap-y-1 rounded-md border border-line bg-white/85 px-3 py-2 text-sm text-ink backdrop-blur">
              <li className="flex items-center gap-1.5">
                <span aria-hidden="true" className="size-2.5 rounded-full bg-flow" />
                Farm
              </li>
              <li className="flex items-center gap-1.5">
                <span aria-hidden="true" className="size-3 rounded-full border-[3px] border-surplus" />
                Surplus
              </li>
              <li className="flex items-center gap-1.5">
                <span aria-hidden="true" className="size-2.5 rounded-full bg-shortage" />
                Shortage
              </li>
            </ul>
          </div>

          {use3d ? (
            <div className="absolute bottom-3 right-3 flex flex-col items-end gap-2 lg:bottom-5 lg:left-6 lg:right-auto lg:items-start">
              <p className="hidden rounded-sm bg-white/70 px-2 py-1 text-xs text-ink-muted lg:block">
                Drag to rotate · pinch or ctrl + scroll to zoom · pick a farm
              </p>
              <div className="pointer-events-auto flex flex-col gap-1.5 lg:flex-row">
                <MapButton label="Zoom in" onClick={() => zoomBy(0.8)} tabbable={interactive}>
                  <path d="M7 3v8M3 7h8" />
                </MapButton>
                <MapButton label="Zoom out" onClick={() => zoomBy(1.25)} tabbable={interactive}>
                  <path d="M3 7h8" />
                </MapButton>
                <MapButton label="Reset view" onClick={resetView} tabbable={interactive}>
                  <path d="M3.5 7a3.5 3.5 0 1 0 1-2.5M3.5 2.5v2h2" />
                </MapButton>
              </div>
            </div>
          ) : null}
        </div>

        {/* ---------- farm card ---------- */}
        {selected && interactive ? (
          <div data-no-drag className="absolute inset-x-3 bottom-3 z-40 lg:inset-x-auto lg:bottom-auto lg:right-6 lg:top-20 lg:w-[360px]">
            <FarmCard farmId={selected} onClose={() => setSelected(null)} onShowInDemo={showFarmInDemo} />
          </div>
        ) : null}

        <p className="sr-only">{description}</p>
      </div>
    </section>
  );
}

function MapButton({
  label,
  onClick,
  tabbable,
  children,
}: {
  label: string;
  onClick: () => void;
  tabbable: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      tabIndex={tabbable ? 0 : -1}
      onClick={onClick}
      className="inline-flex size-10 items-center justify-center rounded-full border border-line bg-white/90 text-ink shadow-sm hover:border-primary"
    >
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
        {children}
      </svg>
    </button>
  );
}
