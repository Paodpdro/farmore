"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Button, Chip, Eyebrow, Heading, Lede, useMotionPaused } from "@/components/shell";
import { cropLabel, establishments, farms, heroFarm, heroForecast, matches, SAMPLE_DATA_LABEL } from "@/lib/mock-data";
import { CanvasBoundary } from "./CanvasBoundary";
import { HeroFallback } from "./HeroFallback";

const HeroCanvas = dynamic(() => import("./HeroCanvas"), { ssr: false });

/* WebGL support, detected once on the client (null during SSR). */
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
const subscribeNoop = () => () => {};
const getServerWebGL = () => null;

const BOB_STYLE = "@keyframes hero-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(4px)}}";

export function Hero() {
  const paused = useMotionPaused();
  const webgl = useSyncExternalStore(subscribeNoop, detectWebGL, getServerWebGL);
  const areaRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const [mount, setMount] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const el = areaRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Mount the canvas only once the hero is in view and the browser is idle.
  useEffect(() => {
    if (!inView || mount || !webgl || failed) return;
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (w.requestIdleCallback) {
      const id = w.requestIdleCallback(() => setMount(true), { timeout: 1500 });
      return () => w.cancelIdleCallback?.(id);
    }
    const id = window.setTimeout(() => setMount(true), 200);
    return () => window.clearTimeout(id);
  }, [inView, mount, webgl, failed]);

  const onReady = useCallback(() => setReady(true), []);
  const onError = useCallback(() => setFailed(true), []);

  const showCanvas = webgl === true && mount && !failed;
  const canvasShown = showCanvas && ready;

  const kg = heroForecast.predictedKg.toLocaleString("en-US");
  const pct = Math.round(heroForecast.confidence * 100);
  const crop = cropLabel[heroForecast.crop].plural;
  const description =
    `Animated map of Qatar showing ${farms.length} farms and ${establishments.length} food businesses. ` +
    `A sensor at ${heroFarm.name} in ${heroFarm.area} predicts a harvest of ${kg} kg of ${crop} at ${pct}% confidence. ` +
    `The ${heroForecast.surplusKg.toLocaleString("en-US")} kg surplus is then routed to ${matches.length} nearby kitchens that are short on ${crop}, ` +
    `and the view pulls back to show surplus flowing across the whole network.`;

  return (
    <section id="top" className="relative isolate flex min-h-[calc(100svh-64px)] flex-col overflow-hidden bg-bg">
      <style>{BOB_STYLE}</style>

      {/* Overlay copy: real text. Stacked above the map on mobile, over it on desktop. */}
      <div className="pointer-events-none relative z-10 mx-auto flex w-full max-w-[1200px] flex-col px-5 pb-6 pt-10 md:px-8 lg:flex-1 lg:justify-center lg:pb-24 lg:pt-12">
        <div className="pointer-events-auto max-w-[34rem]">
          <Eyebrow>Farmore · Qatar</Eyebrow>
          <Heading as="h1" size="xl" text="Grow what Qatar needs." emphasis="needs." className="mt-5" />
          <Lede className="mt-5 max-w-[46ch]">
            Sensors in the field predict each harvest, so surplus reaches the kitchens that are running short.
          </Lede>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button variant="primary" size="lg" href="#demo">
              Watch the live demo
            </Button>
            <Button variant="secondary" size="lg" href="#contact">
              Partner with us
            </Button>
          </div>
        </div>
      </div>

      {/* Canvas area: fixed box, so nothing shifts when WebGL loads. */}
      <div ref={areaRef} className="relative min-h-[380px] flex-1 lg:absolute lg:inset-0 lg:min-h-0 lg:flex-none">
        <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
          <HeroFallback
            className={`absolute inset-0 transition-opacity duration-700 ${canvasShown ? "opacity-0" : "opacity-100"}`}
          />
          {showCanvas ? (
            <div className={`absolute inset-0 transition-opacity duration-700 ${canvasShown ? "opacity-100" : "opacity-0"}`}>
              <CanvasBoundary onError={onError}>
                <HeroCanvas paused={paused} active={!paused && inView} onReady={onReady} onError={onError} labelRef={labelRef} />
              </CanvasBoundary>
            </div>
          ) : null}
          {/* scrims keep the overlay copy readable */}
          <div className="absolute inset-y-0 left-0 hidden w-[62%] bg-linear-to-r from-bg from-35% via-bg/70 to-transparent lg:block" />
          <div className="absolute inset-x-0 top-0 h-14 bg-linear-to-b from-bg to-transparent lg:h-20" />
          <div className="absolute inset-x-0 bottom-0 h-28 bg-linear-to-t from-bg to-transparent" />
        </div>
        {/* Floating sensor label: positioned each frame from the 3D farm point. */}
        <div
          ref={labelRef}
          aria-hidden="true"
          className={`pointer-events-none absolute left-0 top-0 z-10 ${canvasShown ? "" : "invisible"}`}
        >
          <div style={{ opacity: 0 }} className="-translate-x-1/2 -translate-y-full">
            <div className="flex flex-col items-center">
              <div className="w-60 rounded-md border border-line bg-white/90 px-3.5 py-2.5 shadow-sm">
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted">
                  Sensor {heroFarm.sensorId} · {heroFarm.area}
                </p>
                <p className="mt-1.5 font-sans text-xs text-ink-muted">Predicted yield</p>
                <p className="font-display text-xl font-medium leading-tight text-ink">
                  {kg} kg <span className="text-primary">{crop}</span>
                </p>
                <p className="mt-0.5 font-sans text-xs font-medium text-primary">{pct}% confidence</p>
              </div>
              <span className="block h-7 w-px bg-primary/60" />
            </div>
          </div>
        </div>
        <p className="sr-only">{description}</p>
        <div className="absolute bottom-16 right-4 z-10 lg:bottom-auto lg:right-8 lg:top-4">
          <Chip tone="neutral" dot className="border border-line bg-white/80">
            {SAMPLE_DATA_LABEL}
          </Chip>
        </div>
      </div>

      {/* Scroll cue */}
      <div className="pointer-events-none absolute inset-x-0 bottom-5 z-20">
        <div className="mx-auto w-full max-w-[1200px] px-5 md:px-8">
          <a
            href="#demo"
            className="pointer-events-auto inline-flex items-center gap-2 font-sans text-xs font-medium uppercase tracking-[0.18em] text-ink-muted transition-colors hover:text-ink"
          >
            From the field. Into the dashboard.
            <span aria-hidden="true" className="inline-block" style={{ animation: "hero-bob 2.4s ease-in-out infinite" }}>
              ↓
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}
