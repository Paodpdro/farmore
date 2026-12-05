"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type PointerEvent as RPointerEvent } from "react";
import { Button, Chip, Eyebrow, Heading, Lede, useMotionPaused } from "@/components/shell";
import { useDemoStore } from "@/components/demo/store";
import { Minus, Plus, RotateCcw } from "lucide-react";
import {
  SAMPLE_LABEL,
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
import { HERO_IDX, LABEL_PLACE, PLACES } from "./scene-data";
import { MAP_READY, clamp01, seg } from "./timeline";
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
const BOB_STYLE = "@keyframes hero-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(4px)}}";
/** Farm card width on wide screens (px), incl. its right margin. */
const CARD_SPACE = 360 + 24 + 24;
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
  const copyBoxRef = useRef<HTMLDivElement>(null);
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
  const [safeLeft, setSafeLeft] = useState(0);
  const [stageW, setStageW] = useState(0);
  useEffect(() => {
    const r = rig.current;
    r.paused = paused;
    r.filter = filter;
    r.selected = selected;
    r.zoom = zoom;
    // the headline stays pinned on the left (wide screens); on mobile it sits above the map instead
    r.startShiftX = wide ? 0.2 : 0;
    r.startShiftY = 0;
    r.safeLeft = wide ? safeLeft : 0;
    r.safeRight = wide && selected && stageW ? CARD_SPACE / stageW : 0;
    if (!scrolly) r.target = 1;
    r.invalidate?.();
  }, [paused, filter, selected, zoom, wide, scrolly, safeLeft, stageW]);

  // measure where the pinned headline ends, so the map keeps clear of it
  useEffect(() => {
    const stage = stageRef.current;
    const copy = copyBoxRef.current;
    if (!stage || !copy || typeof ResizeObserver === "undefined") return;
    const measure = () => {
      const sw = stage.clientWidth;
      const right = copy.getBoundingClientRect().right - stage.getBoundingClientRect().left;
      setStageW(sw);
      setSafeLeft(sw ? Math.min(0.6, (right + 24) / sw) : 0);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(stage);
    ro.observe(copy);
    return () => ro.disconnect();
  }, []);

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
    const cue = cueRef.current;
    if (!scrolly) return;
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
        className={`isolate flex flex-col overflow-hidden bg-bg lg:block ${scrolly ? "sticky top-16" : "relative"} h-[calc(100svh-4rem)] min-h-[600px] ${
          interactive && canRotate ? "cursor-grab active:cursor-grabbing" : ""
        }`}
        style={{ touchAction: interactive ? "pan-y" : "auto" }}
      >
        {/* ---------- copy: pinned for the whole hero (left on wide screens, on top on mobile) ---------- */}
        <div className="pointer-events-none relative z-20 shrink-0 lg:absolute lg:inset-0">
          <div
            aria-hidden="true"
            className="absolute inset-y-0 left-0 hidden w-[62%] bg-linear-to-r from-bg from-30% via-primary-tint/75 via-55% to-transparent lg:block"
          />
          <div className="relative mx-auto flex h-full w-full max-w-[1200px] flex-col px-5 pb-4 pt-6 md:px-8 lg:justify-center lg:pb-16 lg:pt-0">
            <div ref={copyBoxRef} className="pointer-events-auto max-w-[34rem]">
              <Eyebrow>Farmore · Qatar</Eyebrow>
              <Heading as="h1" size="xl" text="Grow the same, earn more." emphasis="earn more." className="mt-4 lg:mt-5" />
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

        {/* ---------- map area: below the copy on mobile, behind it on wide screens ---------- */}
        <div className="relative min-h-0 flex-1 lg:absolute lg:inset-0">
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
            {/* the map's edges fade into the page (shown on the finished map) */}
            {use3d ? (
              <div
                ref={(el) => {
                  rig.current.vignette = el;
                }}
                className="absolute inset-0 opacity-0"
                style={{
                  background:
                    "radial-gradient(ellipse 60% 58% at var(--map-cx, 50%) 52%, transparent 62%, var(--color-bg) 100%), linear-gradient(to bottom, var(--color-bg), transparent 9%, transparent 88%, var(--color-bg))",
                  ["--map-cx" as string]: wide ? `${(safeLeft + 1) * 50}%` : "50%",
                }}
              />
            ) : null}
          </div>

          {/* static map: loading state when motion is paused, and the no-WebGL version */}
          {!scrolly && !canvasShown ? (
            <div className="absolute inset-0 flex items-center justify-center bg-sea lg:justify-end lg:pr-[8%]">
              <div className="relative h-[86%]" style={{ aspectRatio: `${MAP_BOX.w} / ${MAP_BOX.h}` }}>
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

          {/* 3D pin and place labels, positioned by the scene */}
          {use3d ? (
            <div className="pointer-events-none absolute inset-0 z-10">
              {PLACES.map((pl, i) => (
                <div
                  key={pl.name}
                  aria-hidden="true"
                  ref={(el) => {
                    rig.current.places[i] = el;
                  }}
                  className="absolute left-0 top-0"
                  style={{ visibility: "hidden", opacity: 0 }}
                >
                  <span
                    className={`flex -translate-y-1/2 items-center gap-1.5 whitespace-nowrap text-[11px] font-medium uppercase tracking-[0.14em] text-ink-muted ${
                      pl.side === "left" ? "-translate-x-[calc(100%-2px)] flex-row-reverse" : "-translate-x-0.5"
                    }`}
                  >
                    <span className="size-1 rounded-full bg-ink-muted" />
                    {pl.name}
                  </span>
                </div>
              ))}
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

          {/* scroll cue */}
          {scrolly ? (
            <div ref={cueRef} className="absolute inset-x-0 bottom-4 z-20 flex justify-center lg:bottom-6">
              <button
                type="button"
                onClick={toEnd}
                className="inline-flex items-center gap-2 rounded-full border border-line bg-bg/85 px-4 py-2 font-sans text-sm font-medium text-ink shadow-sm backdrop-blur transition-colors hover:border-primary hover:text-primary"
              >
                Scroll to zoom out
                <span aria-hidden="true" className="inline-block" style={{ animation: "hero-bob 3.2s ease-in-out infinite" }}>
                  ↓
                </span>
              </button>
            </div>
          ) : null}

          {/* ---------- map controls ---------- */}
          <div
            className={`pointer-events-none absolute inset-0 z-30 transition-opacity duration-700 ${interactive ? "opacity-100" : "opacity-0"}`}
            aria-hidden={!interactive}
          >
            <div className="absolute inset-x-0 top-2 flex justify-start overflow-x-auto px-3 lg:left-auto lg:right-6 lg:top-5 lg:justify-end lg:px-0">
              <div role="group" aria-label="Show farms by crop" className="pointer-events-auto flex gap-1 rounded-md border border-line bg-white/90 p-1 shadow-sm backdrop-blur">
                {([null, ...cropOrder] as (Crop | null)[]).map((c) => {
                  const on = filter === c;
                  return (
                    <button
                      key={c ?? "all"}
                      type="button"
                      tabIndex={interactive ? 0 : -1}
                      aria-pressed={on}
                      onClick={() => applyFilter(c)}
                      className={`whitespace-nowrap rounded-sm px-3 py-1.5 text-sm font-medium capitalize transition-colors ${
                        on ? "bg-primary text-white" : "text-ink-muted hover:bg-primary-tint hover:text-primary"
                      }`}
                    >
                      {c ? cropLabel[c].plural : "All"}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="absolute bottom-3 left-3 flex flex-col items-start gap-1.5 lg:bottom-5 lg:left-auto lg:right-6 lg:items-end">
              <Chip tone="neutral" dot className="pointer-events-auto border border-line bg-white/90">
                {SAMPLE_LABEL}
              </Chip>
              <ul aria-label="Legend" className="pointer-events-auto flex flex-wrap gap-x-3 gap-y-1 rounded-md border border-line bg-white/90 px-2.5 py-1.5 text-xs text-ink backdrop-blur lg:gap-x-4 lg:px-3 lg:py-2 lg:text-sm">
                <li className="flex items-center gap-1.5">
                  <span aria-hidden="true" className="size-2 rounded-full bg-flow" />
                  Farm
                </li>
                <li className="flex items-center gap-1.5">
                  <span aria-hidden="true" className="size-2.5 rounded-full border-2 border-surplus" />
                  Surplus
                </li>
                <li className="flex items-center gap-1.5">
                  <span aria-hidden="true" className="size-2 rounded-full bg-shortage" />
                  Shortage
                </li>
              </ul>
            </div>

            {use3d ? (
              <div className="absolute bottom-3 right-3 flex flex-col items-end gap-2 lg:bottom-5 lg:left-auto lg:right-auto lg:items-start" style={wide ? { left: `calc(${safeLeft * 100}% + 8px)` } : undefined}>
                <p className="hidden rounded-sm bg-white/80 px-2 py-1 text-xs text-ink-muted lg:block">
                  Drag to rotate · pinch or ctrl + scroll to zoom · pick a farm
                </p>
                <div className="pointer-events-auto flex gap-1.5">
                  <MapButton label="Zoom in" onClick={() => zoomBy(0.8)} tabbable={interactive}>
                    <Plus size={16} strokeWidth={1.5} aria-hidden="true" />
                  </MapButton>
                  <MapButton label="Zoom out" onClick={() => zoomBy(1.25)} tabbable={interactive}>
                    <Minus size={16} strokeWidth={1.5} aria-hidden="true" />
                  </MapButton>
                  <MapButton label="Reset view" onClick={resetView} tabbable={interactive}>
                    <RotateCcw size={15} strokeWidth={1.5} aria-hidden="true" />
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
        </div>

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
      className="inline-flex size-10 items-center justify-center rounded-md border border-line bg-white/90 text-ink shadow-sm transition-colors hover:border-primary hover:text-primary"
    >
      {children}
    </button>
  );
}
