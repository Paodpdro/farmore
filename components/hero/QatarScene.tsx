"use client";

import { useEffect, useMemo, useRef, useState, type MutableRefObject, type RefObject } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { scene } from "@/lib/tokens";
import { Farm } from "./Farm";
import { Network } from "./Network";
import { SceneClock } from "./clock";
import { HERO_PT, LABELS, OUTLINE_XY, TOP_Y } from "./scene-data";
import { END, PULL, clamp01, ease, lerp, loopOpacity, seg, stepAt } from "./timeline";

const FOV = 30;
const HALF_TAN = Math.tan((FOV * Math.PI) / 360);

/* ------------------------------------------------------------------ */
/* Land and sea                                                        */
/* ------------------------------------------------------------------ */

function Land() {
  const land = useMemo(() => {
    const shape = new THREE.Shape();
    OUTLINE_XY.forEach(([x, y], i) => (i === 0 ? shape.moveTo(x, y) : shape.lineTo(x, y)));
    const g = new THREE.ExtrudeGeometry(shape, {
      depth: 0.35,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.05,
      bevelSegments: 2,
      curveSegments: 1,
    });
    g.rotateX(-Math.PI / 2); // shape y (north) -> world -z, extrusion -> +y
    return g;
  }, []);
  const mats = useMemo(
    () => [new THREE.MeshLambertMaterial({ color: scene.land }), new THREE.MeshLambertMaterial({ color: scene.landSide })],
    [],
  );
  const seaGeo = useMemo(() => new THREE.PlaneGeometry(600, 600), []);
  const seaMat = useMemo(() => new THREE.MeshBasicMaterial({ color: scene.sea }), []);
  useEffect(
    () => () => {
      land.dispose();
      mats.forEach((m) => m.dispose());
      seaGeo.dispose();
      seaMat.dispose();
    },
    [land, mats, seaGeo, seaMat],
  );
  return (
    <>
      <mesh geometry={seaGeo} material={seaMat} rotation-x={-Math.PI / 2} position-y={-0.01} />
      <mesh geometry={land} material={mats} position-y={0.04} />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* DOM labels, positioned from world points each frame                 */
/* ------------------------------------------------------------------ */

function LabelDriver({ clock, containerRef }: { clock: SceneClock; containerRef: RefObject<HTMLDivElement | null> }) {
  const last = useRef<Record<string, string>>({});
  const els = useRef<Record<string, HTMLElement | null>>({});
  const v = useMemo(() => new THREE.Vector3(), []);

  useFrame((state) => {
    const root = containerRef.current;
    if (!root) return;
    for (const L of LABELS) {
      const el = (els.current[L.id] ??= root.querySelector<HTMLElement>(`[data-label="${L.id}"]`));
      if (!el) continue;
      const t = clock.t;
      const k = clamp01(ease(seg(t, L.show[0], L.show[1])) - (L.hide ? ease(seg(t, L.hide[0], L.hide[1])) : 0));
      const p = v.set(L.point[0], L.point[1], L.point[2]).project(state.camera);
      const hw = L.halfWidth ?? 0;
      const x = Math.round(Math.min(Math.max((p.x * 0.5 + 0.5) * state.size.width, hw + 8), state.size.width - hw - 8));
      const y = Math.round((-p.y * 0.5 + 0.5) * state.size.height);
      const key = `${x},${y},${k.toFixed(3)}`;
      if (key === last.current[L.id]) continue;
      last.current[L.id] = key;
      el.style.transform = `translate3d(${x}px,${y}px,0)`;
      el.style.opacity = String(k);
    }
  });
  return null;
}

/* ------------------------------------------------------------------ */
/* Clock and camera                                                    */
/* ------------------------------------------------------------------ */

function Timekeeper({
  clock,
  pausedRef,
  onReady,
  onStep,
  onDone,
  labelsRef,
}: {
  clock: SceneClock;
  pausedRef: MutableRefObject<boolean>;
  onReady: () => void;
  onStep: (n: 1 | 2 | 3) => void;
  onDone: () => void;
  labelsRef: RefObject<HTMLDivElement | null>;
}) {
  const ready = useRef(false);
  const step = useRef(0);
  const done = useRef(false);

  useFrame((state, delta) => {
    if (!pausedRef.current) clock.advance(delta);
    const t = clock.t;
    // fade across the loop boundary (canvas and its DOM labels together)
    const o = String(pausedRef.current ? 1 : loopOpacity(t));
    state.gl.domElement.style.opacity = o;
    if (labelsRef.current) labelsRef.current.style.opacity = o;
    const cam = state.camera as THREE.PerspectiveCamera;
    const aspect = state.size.width / Math.max(1, state.size.height);

    // one eased move: 0 = on the greenhouse, 1 = the whole of Qatar
    const k = ease(seg(t, PULL[0], PULL[1]));
    const dIn = aspect < 0.9 ? 5.8 : 4.3;
    const dOut = Math.max(17.4, 11 / aspect) / (2 * HALF_TAN);
    const d = Math.exp(lerp(Math.log(dIn), Math.log(dOut), k));
    const elev = lerp(0.8, 0.95, k);
    const az = lerp(-0.55, 0, k);
    const tx = lerp(HERO_PT.x, 0, k);
    const ty = lerp(TOP_Y + 0.1, 0, k);
    const tz = lerp(-HERO_PT.y, 0, k);
    const ce = Math.cos(elev);
    cam.position.set(tx + d * Math.sin(az) * ce, ty + d * Math.sin(elev), tz + d * Math.cos(az) * ce);
    cam.lookAt(tx, ty, tz);
    cam.updateMatrixWorld();

    const s = stepAt(t);
    if (s !== step.current) {
      step.current = s;
      onStep(s);
    }
    if (!ready.current) {
      ready.current = true;
      onReady();
    }
    if (!done.current && t >= END) {
      done.current = true;
      onDone();
    }
  }, -1);

  return null;
}

/* ------------------------------------------------------------------ */
/* Root                                                                */
/* ------------------------------------------------------------------ */

export function QatarScene({
  paused,
  onReady,
  onStep,
  onDone,
  labelsRef,
}: {
  paused: boolean;
  onReady: () => void;
  onStep: (n: 1 | 2 | 3) => void;
  onDone: () => void;
  labelsRef: RefObject<HTMLDivElement | null>;
}) {
  const [clock] = useState(() => new SceneClock(paused));
  const pausedRef = useRef(paused);
  const invalidate = useThree((s) => s.invalidate);

  useEffect(() => {
    pausedRef.current = paused;
    if (!paused) return;
    // make sure a paused / static scene (and its labels) gets drawn
    const id = requestAnimationFrame(() => invalidate());
    const id2 = window.setTimeout(() => invalidate(), 250);
    return () => {
      cancelAnimationFrame(id);
      window.clearTimeout(id2);
    };
  }, [paused, invalidate]);

  return (
    <>
      <hemisphereLight args={["#ffffff", scene.landSide, 2.0]} />
      <directionalLight color="#ffffff" intensity={1.3} position={[-6, 10, 8]} />
      <Timekeeper clock={clock} pausedRef={pausedRef} onReady={onReady} onStep={onStep} onDone={onDone} labelsRef={labelsRef} />
      <Land />
      <Farm clock={clock} />
      <Network clock={clock} />
      <LabelDriver clock={clock} containerRef={labelsRef} />
    </>
  );
}
