"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type MutableRefObject, type RefObject } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { colors } from "@/lib/tokens";
import { establishments, farms } from "@/lib/mock-data";
import {
  ARCS,
  EST_PTS,
  EST_SCHEDULE,
  FARM_PTS,
  HERO_IDX,
  HERO_PT,
  OUTLINE_XY,
  TOP_Y,
  type ArcDef,
} from "./scene-data";
import {
  CAM_IN,
  CAM_OUT,
  CYCLE,
  FADE_START,
  LABEL_IN,
  LABEL_OUT,
  PULSE_START,
  SENSOR_IN,
  STATIC_T,
  clamp01,
  ease,
  lerp,
  seg,
} from "./timeline";

class SceneClock {
  t: number;
  forceLabel: boolean;
  constructor(paused: boolean) {
    this.t = paused ? STATIC_T : 0;
    this.forceLabel = paused;
  }
  advance(dt: number) {
    this.t = (this.t + Math.min(dt, 0.5)) % CYCLE;
    this.forceLabel = false;
  }
}

const C_ACCENT = new THREE.Color(colors.accent);
const C_PRIMARY = new THREE.Color(colors.primary);
const C_ALERT = new THREE.Color(colors.alert);
const C_NEUTRAL = new THREE.Color(colors.inkMuted);

const ARC_Y = TOP_Y + 0.22;
const TUBE_SEG = 36;
const TUBE_RAD = 5;

/* ------------------------------------------------------------------ */
/* Static world: land, water, dotted "fields"                          */
/* ------------------------------------------------------------------ */

function buildLand() {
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
}

function insidePolygon(x: number, y: number) {
  let inside = false;
  for (let i = 0, j = OUTLINE_XY.length - 1; i < OUTLINE_XY.length; j = i++) {
    const [xi, yi] = OUTLINE_XY[i];
    const [xj, yj] = OUTLINE_XY[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

function Land() {
  const land = useMemo(() => buildLand(), []);
  const dotGeo = useMemo(() => new THREE.CircleGeometry(0.035, 8).rotateX(-Math.PI / 2), []);
  const dots = useMemo(() => {
    const out: number[] = [];
    const step = 0.42;
    for (let x = -4.2; x <= 4.2; x += step) {
      for (let y = -8.2; y <= 8.2; y += step) {
        if (insidePolygon(x, y) && insidePolygon(x + 0.12, y) && insidePolygon(x - 0.12, y)) out.push(x, y);
      }
    }
    return out;
  }, []);
  const dotsRef = useRef<THREE.InstancedMesh>(null);

  useLayoutEffect(() => {
    const m = dotsRef.current;
    if (!m) return;
    const o = new THREE.Object3D();
    for (let i = 0; i < dots.length / 2; i++) {
      o.position.set(dots[i * 2], TOP_Y + 0.006, -dots[i * 2 + 1]);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  }, [dots]);

  return (
    <>
      <mesh rotation-x={-Math.PI / 2} position-y={-0.01}>
        <planeGeometry args={[600, 600]} />
        <meshBasicMaterial color={colors.sea} />
      </mesh>
      <mesh geometry={land} position-y={0.04}>
        <meshLambertMaterial attach="material-0" color={colors.sand} />
        <meshLambertMaterial attach="material-1" color={colors.sandDeep} />
      </mesh>
      <instancedMesh ref={dotsRef} args={[dotGeo, undefined, dots.length / 2]} frustumCulled={false}>
        <meshBasicMaterial color={colors.sandDeep} transparent opacity={0.85} />
      </instancedMesh>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Farms (pins + pulsing rings)                                        */
/* ------------------------------------------------------------------ */

function Farms({ clock }: { clock: SceneClock }) {
  const stems = useRef<THREE.InstancedMesh>(null);
  const heads = useRef<THREE.InstancedMesh>(null);
  const rings = useRef<(THREE.Mesh | null)[]>([]);
  const stemGeo = useMemo(() => new THREE.CylinderGeometry(0.022, 0.022, 0.45, 6).translate(0, 0.225, 0), []);
  const headGeo = useMemo(() => new THREE.SphereGeometry(0.14, 12, 8), []);
  const ringGeo = useMemo(() => new THREE.RingGeometry(0.17, 0.22, 28).rotateX(-Math.PI / 2), []);

  useLayoutEffect(() => {
    const o = new THREE.Object3D();
    FARM_PTS.forEach((p, i) => {
      const s = i === HERO_IDX ? 1.35 : 1;
      o.scale.setScalar(1);
      o.position.set(p.x, TOP_Y, -p.y);
      o.scale.set(1, s, 1);
      o.updateMatrix();
      stems.current?.setMatrixAt(i, o.matrix);
      o.position.set(p.x, TOP_Y + 0.45 * s + 0.04, -p.y);
      o.scale.setScalar(s);
      o.updateMatrix();
      heads.current?.setMatrixAt(i, o.matrix);
    });
    if (stems.current) stems.current.instanceMatrix.needsUpdate = true;
    if (heads.current) heads.current.instanceMatrix.needsUpdate = true;
  }, []);

  useFrame(() => {
    const t = clock.t;
    rings.current.forEach((m, i) => {
      if (!m) return;
      const phase = (t * 0.45 + i * 0.37) % 1;
      const s = (0.6 + phase * 2.2) * (i === HERO_IDX ? 1.3 : 1);
      m.scale.set(s, 1, s);
      (m.material as THREE.MeshBasicMaterial).opacity = (1 - phase) * 0.5;
    });
  });

  return (
    <>
      <instancedMesh ref={stems} args={[stemGeo, undefined, farms.length]} frustumCulled={false}>
        <meshLambertMaterial color={colors.primaryDeep} />
      </instancedMesh>
      <instancedMesh ref={heads} args={[headGeo, undefined, farms.length]} frustumCulled={false}>
        <meshLambertMaterial color={colors.primary} />
      </instancedMesh>
      {FARM_PTS.map((p, i) => (
        <mesh
          key={p.id}
          ref={(m) => {
            rings.current[i] = m;
          }}
          geometry={ringGeo}
          position={[p.x, TOP_Y + 0.02, -p.y]}
        >
          <meshBasicMaterial color={colors.primary} transparent depthWrite={false} opacity={0.4} />
        </mesh>
      ))}
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Establishments (instanced, colour driven by the story)              */
/* ------------------------------------------------------------------ */

function Establishments({ clock }: { clock: SceneClock }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const dummy = useRef(new THREE.Object3D());
  const col = useRef(new THREE.Color());
  const geo = useMemo(() => new THREE.SphereGeometry(0.1, 10, 8), []);

  useFrame(() => {
    const m = ref.current;
    if (!m) return;
    const t = clock.t;
    const fade = seg(t, FADE_START, CYCLE);
    const o = dummy.current;
    const c = col.current;
    for (let i = 0; i < EST_PTS.length; i++) {
      const s = EST_SCHEDULE[i];
      const p = EST_PTS[i];
      c.copy(C_NEUTRAL);
      let pop = 0;
      if (s) {
        const l = seg(t, s.lightAt, s.lightAt + 0.4);
        const g = seg(t, s.arriveAt, s.arriveAt + 0.4);
        c.lerp(C_ALERT, l).lerp(C_PRIMARY, g);
        c.lerp(C_NEUTRAL, fade);
        pop = 0.4 * l * (1 - fade);
      }
      o.position.set(p.x, TOP_Y + 0.1, -p.y);
      o.scale.setScalar(1 + pop);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
      m.setColorAt(i, c);
    }
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  });

  return (
    <instancedMesh ref={ref} args={[geo, undefined, establishments.length]} frustumCulled={false}>
      <meshLambertMaterial color={colors.white} />
    </instancedMesh>
  );
}

/* ------------------------------------------------------------------ */
/* Sensor on the hero farm                                             */
/* ------------------------------------------------------------------ */

function Sensor({ clock }: { clock: SceneClock }) {
  const group = useRef<THREE.Group>(null);
  const rings = useRef<(THREE.Mesh | null)[]>([]);
  const ringGeo = useMemo(() => new THREE.RingGeometry(0.16, 0.2, 32).rotateX(-Math.PI / 2), []);

  useFrame(() => {
    const g = group.current;
    if (!g) return;
    const t = clock.t;
    const fade = seg(t, FADE_START, CYCLE);
    const k = ease(seg(t, SENSOR_IN[0], SENSOR_IN[1])) * (1 - fade);
    g.visible = k > 0.001;
    g.scale.setScalar(Math.max(k, 0.001));
    rings.current.forEach((m, i) => {
      if (!m) return;
      const raw = (t - PULSE_START) / 1.8 + i * 0.5;
      const on = t > PULSE_START && k > 0.5;
      const phase = raw - Math.floor(raw);
      m.visible = on;
      if (!on) return;
      const s = 0.5 + phase * 3.6;
      m.scale.set(s, 1, s);
      (m.material as THREE.MeshBasicMaterial).opacity = (1 - phase) * 0.7;
    });
  });

  const top = 0.86;
  return (
    <group ref={group} position={[HERO_PT.x + 0.38, TOP_Y, -HERO_PT.y + 0.2]} visible={false}>
      <mesh position-y={0.4}>
        <cylinderGeometry args={[0.025, 0.025, 0.8, 6]} />
        <meshLambertMaterial color={colors.primaryDeep} />
      </mesh>
      <mesh position-y={top}>
        <boxGeometry args={[0.24, 0.16, 0.16]} />
        <meshLambertMaterial color={colors.primaryDeep} />
      </mesh>
      <mesh position-y={top + 0.14}>
        <sphereGeometry args={[0.05, 8, 6]} />
        <meshBasicMaterial color={colors.accent} />
      </mesh>
      {[0, 1].map((i) => (
        <mesh
          key={i}
          ref={(m) => {
            rings.current[i] = m;
          }}
          geometry={ringGeo}
          position-y={top}
        >
          <meshBasicMaterial color={colors.primary} transparent depthWrite={false} opacity={0.6} />
        </mesh>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Arcs                                                                */
/* ------------------------------------------------------------------ */

function ArcView({ arc, clock }: { arc: ArcDef; clock: SceneClock }) {
  const tubeRef = useRef<THREE.Mesh>(null);
  const glowRef = useRef<THREE.Mesh>(null);
  const headRef = useRef<THREE.Mesh>(null);
  const lastCount = useRef(-1);

  const { curve, tube, glow } = useMemo(() => {
    const f = FARM_PTS[arc.farmIdx];
    const e = EST_PTS[arc.estIdx];
    const a = new THREE.Vector3(f.x, ARC_Y, -f.y);
    const b = new THREE.Vector3(e.x, ARC_Y, -e.y);
    const mid = a.clone().add(b).multiplyScalar(0.5);
    mid.y += 0.8 + a.distanceTo(b) * 0.5;
    const c = new THREE.QuadraticBezierCurve3(a, mid, b);
    return {
      curve: c,
      tube: new THREE.TubeGeometry(c, TUBE_SEG, 0.075, TUBE_RAD, false),
      glow: new THREE.TubeGeometry(c, TUBE_SEG, 0.2, TUBE_RAD, false),
    };
  }, [arc]);
  const headGeo = useMemo(() => new THREE.SphereGeometry(0.17, 12, 8), []);

  useFrame(() => {
    const tm = tubeRef.current;
    const gm = glowRef.current;
    const hm = headRef.current;
    if (!tm || !gm || !hm) return;
    const t = clock.t;
    const p = clamp01((t - arc.start) / arc.dur);
    const pe = ease(p);
    const fade = 1 - seg(t, FADE_START, CYCLE);
    const arrived = seg(t, arc.start + arc.dur, arc.start + arc.dur + 0.6);
    const vis = p > 0 && fade > 0;
    tm.visible = vis;
    gm.visible = vis;
    hm.visible = vis && p < 1;
    if (!vis) return;

    const count = Math.floor(pe * TUBE_SEG) * TUBE_RAD * 6;
    if (count !== lastCount.current) {
      lastCount.current = count;
      tube.setDrawRange(0, count);
      glow.setDrawRange(0, count);
    }
    const tmat = tm.material as THREE.MeshBasicMaterial;
    tmat.color.lerpColors(C_ACCENT, C_PRIMARY, arrived);
    tmat.opacity = 0.95 * fade;
    const gmat = gm.material as THREE.MeshBasicMaterial;
    gmat.color.copy(tmat.color);
    gmat.opacity = (0.1 + 0.12 * arrived * (0.65 + 0.35 * Math.sin(t * 2.4 + arc.start))) * fade;
    if (hm.visible) curve.getPoint(pe, hm.position);
  });

  return (
    <>
      <mesh ref={tubeRef} geometry={tube} visible={false}>
        <meshBasicMaterial color={colors.accent} transparent />
      </mesh>
      <mesh ref={glowRef} geometry={glow} visible={false}>
        <meshBasicMaterial color={colors.accent} transparent depthWrite={false} />
      </mesh>
      <mesh ref={headRef} geometry={headGeo} visible={false}>
        <meshBasicMaterial color={colors.accent} />
      </mesh>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Floating label: a DOM card owned by Hero, positioned from the 3D point */
/* ------------------------------------------------------------------ */

function applyLabel(el: HTMLElement, card: HTMLElement, x: number, y: number, k: number) {
  el.style.transform = `translate3d(${x}px,${y}px,0)`;
  card.style.opacity = String(k);
  card.style.transform = `translateY(${((1 - k) * 18).toFixed(1)}px)`;
}

function LabelDriver({ clock, labelRef }: { clock: SceneClock; labelRef: RefObject<HTMLDivElement | null> }) {
  const last = useRef("");
  const v = useRef(new THREE.Vector3());

  useFrame((state) => {
    const el = labelRef.current;
    const card = el?.firstElementChild as HTMLElement | null;
    if (!el || !card) return;
    const k = clock.forceLabel
      ? 1
      : clamp01(ease(seg(clock.t, LABEL_IN[0], LABEL_IN[1])) - ease(seg(clock.t, LABEL_OUT[0], LABEL_OUT[1])));
    const p = v.current.set(HERO_PT.x, TOP_Y + 1.1, -HERO_PT.y).project(state.camera);
    const x = Math.round((p.x * 0.5 + 0.5) * state.size.width);
    const y = Math.round((-p.y * 0.5 + 0.5) * state.size.height);
    const key = `${x},${y},${k.toFixed(3)}`;
    if (key === last.current) return;
    last.current = key;
    applyLabel(el, card, x, y, k);
  });

  return null;
}

/* ------------------------------------------------------------------ */
/* Clock + camera                                                      */
/* ------------------------------------------------------------------ */

function Timekeeper({
  clock,
  pausedRef,
  onReady,
}: {
  clock: SceneClock;
  pausedRef: MutableRefObject<boolean>;
  onReady: () => void;
}) {
  const ready = useRef(false);

  useFrame((state, delta) => {
    if (!pausedRef.current) clock.advance(delta);
    const t = clock.t;
    const cam = state.camera as THREE.PerspectiveCamera;
    const aspect = state.size.width / Math.max(1, state.size.height);

    const f = clamp01(ease(seg(t, CAM_IN[0], CAM_IN[1])) - ease(seg(t, CAM_OUT[0], CAM_OUT[1])));
    const tx = lerp(0, HERO_PT.x, f);
    const ty = lerp(0, 0.3, f);
    const tz = lerp(0, -HERO_PT.y, f);
    const d = lerp(aspect < 1.15 ? 32 : 30, 12, f);
    const elev = lerp(0.87, 0.7, f); // ~50deg -> ~40deg above the ground
    const az = 0.3 * f;
    const ce = Math.cos(elev);
    cam.position.set(tx + d * Math.sin(az) * ce, ty + d * Math.sin(elev), tz + d * Math.cos(az) * ce);
    // screen-space shift: on wide screens push the focus into the right ~60% (clear of the text column)
    const shift = clamp01((aspect - 1.15) / 0.5) * 0.2 * state.size.width;
    cam.setViewOffset(state.size.width, state.size.height, -shift, 0, state.size.width, state.size.height);
    cam.lookAt(tx, ty, tz);
    cam.updateMatrixWorld();

    if (!ready.current) {
      ready.current = true;
      onReady();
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
  labelRef,
}: {
  paused: boolean;
  onReady: () => void;
  labelRef: RefObject<HTMLDivElement | null>;
}) {
  const [clock] = useState(() => new SceneClock(paused));
  const pausedRef = useRef(paused);
  const invalidate = useThree((s) => s.invalidate);

  useEffect(() => {
    pausedRef.current = paused;
    if (!paused) return;
    // make sure a paused / static scene (incl. the Html label) gets drawn
    const id = requestAnimationFrame(() => invalidate());
    const id2 = window.setTimeout(() => invalidate(), 250);
    return () => {
      cancelAnimationFrame(id);
      window.clearTimeout(id2);
    };
  }, [paused, invalidate]);

  return (
    <>
      <hemisphereLight args={[colors.white, colors.sandDeep, 2.0]} />
      <directionalLight color={colors.white} intensity={1.3} position={[-6, 10, 8]} />
      <Timekeeper clock={clock} pausedRef={pausedRef} onReady={onReady} />
      <Land />
      <Farms clock={clock} />
      <Establishments clock={clock} />
      <Sensor clock={clock} />
      {ARCS.map((a) => (
        <ArcView key={a.id} arc={a} clock={clock} />
      ))}
      <LabelDriver clock={clock} labelRef={labelRef} />
    </>
  );
}
