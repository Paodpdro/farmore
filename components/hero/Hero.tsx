"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Button, Heading, Kicker, Lede, StatusChip, useMotionPaused } from "@/components/shell";
import { cropLabel, establishments, farms, heroFarm, heroForecast, matches } from "@/lib/mock-data";
import { CanvasBoundary } from "./CanvasBoundary";
import { HeroFallback } from "./HeroFallback";
import { HeroLabels } from "./HeroLabels";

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

const STEPS = ["Monitor", "Grade", "Route"] as const;

export function Hero() {
  const paused = useMotionPaused();
  const webgl = useSyncExternalStore(subscribeNoop, detectWebGL, getServerWebGL);
  const areaRef = useRef<HTMLDivElement>(null);
  const labelsRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const [mount, setMount] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [step, setStep] = useState<1 | 2 | 3 | null>(null);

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
  const crop = cropLabel[heroForecast.crop].plural;
  const description =
    `Animated 3D view. It opens on a greenhouse at ${heroFarm.name} in ${heroFarm.area}, where field nodes in the tomato rows ` +
    `predict a harvest of ${kg} kg of ${crop} in ${heroForecast.harvestInDays} days, with ${heroForecast.surplusKg.toLocaleString("en-US")} kg of surplus. ` +
    `The view then pulls back to a map of Qatar with ${farms.length} farms, the Al Khor hub and ${establishments.length} buyers, ` +
    `and routes the surplus from the farm to the hub and on to ${matches.length} kitchens that are short on ${crop}.`;

  return (
    <section id="top" className="relative isolate overflow-hidden bg-surface-0">
      {/* Brand moment: the field stripes bleed off the bottom-right edge. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-6 -right-20 -z-10 h-[120px] w-[300px] bg-contain bg-right-bottom bg-no-repeat md:h-[168px] md:w-[420px]"
        style={{ backgroundImage: "url(/brand/farmore-field-stripes.svg)" }}
      />

      <div className="mx-auto grid w-full max-w-[1200px] items-center gap-10 px-5 py-12 md:px-8 lg:min-h-[calc(100svh-56px)] lg:grid-cols-[5fr_7fr] lg:gap-14 lg:py-16">
        <div>
          <Kicker>Farmore · Qatar</Kicker>
          <Heading as="h1" size="hero" text="Grow the same, earn more" emphasis="earn more" className="mt-3" />
          <Lede className="mt-5">
            Sensors in the field see each harvest coming. A grading station measures what every batch is good for, and we
            route it to the kitchen that needs it.
          </Lede>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button variant="primary" size="lg" href="#demo">
              Run the live demo
            </Button>
            <Button variant="secondary" size="lg" href="#model">
              See how it works
            </Button>
          </div>
        </div>

        <div>
          {/* Fixed-size box, so nothing shifts when WebGL loads. */}
          <div
            ref={areaRef}
            className="relative aspect-square w-full overflow-hidden rounded-xl border border-line bg-surface-200 lg:aspect-auto lg:h-[clamp(480px,calc(100svh-15rem),640px)]"
          >
            <div aria-hidden="true" className="absolute inset-0">
              <HeroFallback
                className={`absolute inset-0 transition-opacity duration-[400ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${canvasShown ? "opacity-0" : "opacity-100"}`}
              />
              {showCanvas ? (
                <div
                  className={`absolute inset-0 transition-opacity duration-[400ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${canvasShown ? "opacity-100" : "opacity-0"}`}
                >
                  <CanvasBoundary onError={onError}>
                    <HeroCanvas
                      paused={paused}
                      active={!paused && inView}
                      onReady={onReady}
                      onError={onError}
                      onStep={setStep}
                      labelsRef={labelsRef}
                    />
                  </CanvasBoundary>
                </div>
              ) : null}
            </div>
            <div ref={labelsRef} className="pointer-events-none absolute inset-0">
              <HeroLabels visible={canvasShown} />
            </div>
            <p className="sr-only">{description}</p>
            <div className="absolute left-3 top-3 z-20">
              <StatusChip status="neutral" className="border border-line bg-surface-100">
                Sample data
              </StatusChip>
            </div>
          </div>

          <ol aria-label="Farmore in three steps" className="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-sm leading-5">
            {STEPS.map((name, i) => {
              const current = step === i + 1;
              return (
                <li
                  key={name}
                  aria-current={current ? "step" : undefined}
                  className={`transition-colors duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] ${current ? "text-ink" : "text-ink-muted"}`}
                >
                  <span className="mr-1.5 font-mono">{i + 1}</span>
                  {name}
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
