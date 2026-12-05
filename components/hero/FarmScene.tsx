"use client";
/* React Three Fiber: the scene mutates Three.js objects and the shared rig ref every frame, by design. */
/* eslint-disable react-hooks/immutability */

import { useEffect, useLayoutEffect, useMemo, useRef, type MutableRefObject } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { colors } from "@/lib/tokens";
import { establishments, farms, forecastByFarm } from "@/lib/mock-data";
import {
  EST_PTS,
  FARM_PTS,
  HERO_IDX,
  HERO_PT,
  OUTLINE_XY,
  POP_ORDER,
  TOP_Y,
  insidePolygon,
  rand,
} from "./scene-data";
import {
  EST_IN,
  PIN_DUR,
  PIN_START,
  PIN_STEP,
  P_FIELDS,
  P_MAP,
  clamp01,
  damp,
  ease,
  expLerp,
  lerp,
  seg,
} from "./timeline";
import type { Rig } from "./rig";

type RigRef = MutableRefObject<Rig>;

/** Hero farm in world space (x east, z south). */
const H = new THREE.Vector3(HERO_PT.x, TOP_Y, -HERO_PT.y);
/** Sensor position, relative to the hero farm. */
const SENSOR = new THREE.Vector3(0.035, 0, 0.075);
const SENSOR_W = H.clone().add(SENSOR);
const MAP_CENTRE = new THREE.Vector3(0.3, TOP_Y, -0.9);

const PIN_H = 0.45;
const FRONDS = [0, 1, 2, 3, 4, 5, 6].map((i) => (i / 7) * Math.PI * 2);

/* ------------------------------------------------------------------ */
/* Sky + fog                                                           */
/* ------------------------------------------------------------------ */

function Sky() {
  const ref = useRef<THREE.Mesh>(null);
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        uniforms: {
          horizon: { value: new THREE.Color(colors.accentSoft) },
          zenith: { value: new THREE.Color(colors.sea) },
        },
        vertexShader: "varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
        fragmentShader:
          "uniform vec3 horizon; uniform vec3 zenith; varying vec3 vDir; void main(){ float k = smoothstep(-0.02, 0.45, vDir.y); gl_FragColor = vec4(mix(horizon, zenith, k), 1.0); }",
      }),
    [],
  );
  useFrame(({ camera }) => ref.current?.position.copy(camera.position));
  return (
    <mesh ref={ref} material={mat} renderOrder={-1} frustumCulled={false}>
      <sphereGeometry args={[300, 24, 12]} />
    </mesh>
  );
}

/* ------------------------------------------------------------------ */
/* Land, sea, fields, dunes, scrub                                     */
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
    g.rotateX(-Math.PI / 2);
    return g;
  }, []);
  return (
    <>
      <mesh rotation-x={-Math.PI / 2} position-y={-0.01}>
        <planeGeometry args={[600, 600]} />
        <meshLambertMaterial color={colors.sea} />
      </mesh>
      <mesh geometry={land} position-y={0.04}>
        <meshLambertMaterial attach="material-0" color={colors.sand} />
        <meshLambertMaterial attach="material-1" color={colors.sandDeep} />
      </mesh>
    </>
  );
}

type Inst = { x: number; z: number; s: number; sy?: number; rot?: number; color: string };

function useInstances(ref: React.RefObject<THREE.InstancedMesh | null>, items: Inst[], y: number) {
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    const o = new THREE.Object3D();
    const c = new THREE.Color();
    items.forEach((it, i) => {
      o.position.set(it.x, y, it.z);
      o.rotation.set(0, it.rot ?? 0, 0);
      o.scale.set(it.s, it.sy ?? it.s, it.s);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
      m.setColorAt(i, c.set(it.color));
    });
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, [ref, items, y]);
}

/** Centre-pivot and plot fields around the farming areas (decorative). */
function Fields() {
  const items = useMemo(() => {
    const out: Inst[] = [];
    const palette = [colors.primary, colors.primary, colors.primarySoft, colors.primaryDeep, colors.sandDeep];
    let n = 0;
    const tryAdd = (x: number, y: number, r: number) => {
      if (Math.hypot(x - HERO_PT.x, y - HERO_PT.y) < 0.24) return;
      if (!insidePolygon(x, y) || out.some((o) => Math.hypot(o.x - x, -o.z - y) < (o.s + r) * 1.15)) return;
      out.push({ x, z: -y, s: r, color: palette[Math.floor(rand(n, 7) * palette.length)] });
    };
    FARM_PTS.forEach((f, fi) => {
      for (let k = 0; k < 26; k++, n++) {
        const a = rand(n, 3 + fi) * Math.PI * 2;
        const d = 0.26 + rand(n, 5) * 1.1;
        tryAdd(f.x + Math.cos(a) * d, f.y + Math.sin(a) * d, 0.025 + rand(n, 9) * 0.04);
      }
    });
    for (let k = 0; k < 140; k++, n++) {
      tryAdd(-4 + rand(n, 11) * 8, -1 + rand(n, 13) * 9, 0.03 + rand(n, 17) * 0.035);
    }
    return out;
  }, []);
  const ref = useRef<THREE.InstancedMesh>(null);
  const geo = useMemo(() => new THREE.CircleGeometry(1, 28).rotateX(-Math.PI / 2), []);
  useInstances(ref, items, TOP_Y + 0.0015);
  return (
    <instancedMesh ref={ref} args={[geo, undefined, items.length]} frustumCulled={false}>
      <meshLambertMaterial color={colors.white} />
    </instancedMesh>
  );
}

/** Low dunes behind the farm: the opening backdrop. They sink away as the camera climbs. */
function Dunes({ rig }: { rig: RigRef }) {
  const items = useMemo(() => {
    const out: Inst[] = [];
    for (let i = 0; i < 46; i++) {
      const a = Math.PI * (0.7 + rand(i, 21) * 1.15);
      const d = 0.4 + rand(i, 23) * 1.9;
      const x = H.x + Math.cos(a) * d;
      const z = H.z + Math.sin(a) * d;
      if (!insidePolygon(x, -z)) continue;
      out.push({
        x,
        z,
        s: 0.1 + rand(i, 25) * 0.28,
        sy: 0.02 + rand(i, 27) * 0.045,
        rot: rand(i, 29) * Math.PI,
        color: rand(i, 31) > 0.55 ? colors.sandDeep : colors.sand,
      });
    }
    return out;
  }, []);
  const ref = useRef<THREE.InstancedMesh>(null);
  const geo = useMemo(() => new THREE.SphereGeometry(1, 18, 10), []);
  useInstances(ref, items, TOP_Y);
  useFrame(() => {
    const m = ref.current;
    if (!m) return;
    // sink below the ground (flattening them leaves visible discs)
    const k = 1 - ease(seg(rig.current.p, 0.22, 0.5));
    m.visible = k > 0.01;
    m.position.y = -(1 - k) * 0.09;
  });
  return (
    <instancedMesh ref={ref} args={[geo, undefined, items.length]} frustumCulled={false}>
      <meshLambertMaterial color={colors.white} />
    </instancedMesh>
  );
}

/** Tiny shrubs and stones so the close-up ground isn't flat. */
function Scrub() {
  const items = useMemo(() => {
    const out: Inst[] = [];
    const palette = [colors.primaryDeep, colors.sandDeep, colors.sandDeep, colors.inkMuted];
    for (let i = 0; i < 420; i++) {
      const a = rand(i, 41) * Math.PI * 2;
      const d = 0.07 + Math.pow(rand(i, 43), 0.7) * 0.55;
      const x = H.x + Math.cos(a) * d;
      const z = H.z + Math.sin(a) * d;
      if (x > H.x - 0.13 && x < H.x + 0.13 && z > H.z - 0.12 && z < H.z + 0.16) continue;
      out.push({ x, z, s: 0.0005 + rand(i, 47) * 0.0013, color: palette[Math.floor(rand(i, 49) * palette.length)] });
    }
    return out;
  }, []);
  const ref = useRef<THREE.InstancedMesh>(null);
  const geo = useMemo(() => new THREE.SphereGeometry(1, 6, 4), []);
  useInstances(ref, items, TOP_Y + 0.0006);
  return (
    <instancedMesh ref={ref} args={[geo, undefined, items.length]} frustumCulled={false}>
      <meshLambertMaterial color={colors.white} />
    </instancedMesh>
  );
}

/* ------------------------------------------------------------------ */
/* The opening farm: greenhouses, crop rows, palms, a farmhouse        */
/* ------------------------------------------------------------------ */

function Farm() {
  const tunnel = useMemo(() => {
    const g = new THREE.CylinderGeometry(0.011, 0.011, 0.11, 20, 1, false, 0, Math.PI);
    g.rotateZ(Math.PI / 2);
    return g;
  }, []);
  const rows = useMemo(() => Array.from({ length: 12 }, (_, i) => i), []);
  const palms = useMemo(() => Array.from({ length: 7 }, (_, i) => -0.105 + i * 0.035), []);

  return (
    <group position={[H.x, TOP_Y, H.z]}>
      {/* soil beds */}
      <mesh rotation-x={-Math.PI / 2} position={[0.0, 0.0008, 0.09]}>
        <planeGeometry args={[0.16, 0.12]} />
        <meshLambertMaterial color={colors.sandDeep} />
      </mesh>
      {rows.map((i) => (
        <mesh key={i} position={[0, 0.0013, 0.038 + i * 0.0095]} rotation-z={Math.PI / 2} scale={[0.55, 1, 1]}>
          <cylinderGeometry args={[0.0024, 0.0028, 0.145, 8, 1]} />
          <meshLambertMaterial color={i % 3 === 0 ? colors.primaryDeep : colors.primary} />
        </mesh>
      ))}
      {/* greenhouse tunnels */}
      {[0, 1, 2, 3, 4].map((i) => (
        <group key={i} position={[-0.005, 0, -0.085 + i * 0.026]}>
          <mesh geometry={tunnel}>
            <meshLambertMaterial color={colors.white} transparent opacity={0.88} side={THREE.DoubleSide} />
          </mesh>
          <mesh rotation-x={-Math.PI / 2} position-y={0.0005}>
            <planeGeometry args={[0.11, 0.021]} />
            <meshLambertMaterial color={colors.primarySoft} />
          </mesh>
        </group>
      ))}
      {/* farmhouse + water tank */}
      <mesh position={[0.1, 0.007, -0.06]}>
        <boxGeometry args={[0.03, 0.014, 0.02]} />
        <meshLambertMaterial color={colors.white} />
      </mesh>
      <mesh position={[0.124, 0.01, -0.045]}>
        <cylinderGeometry args={[0.005, 0.005, 0.02, 14]} />
        <meshLambertMaterial color={colors.bgDeep} />
      </mesh>
      {/* date palms along the track */}
      {palms.map((x, i) => (
        <group key={i} position={[x, 0, -0.12 - (i % 2) * 0.006]}>
          <mesh position-y={0.014}>
            <cylinderGeometry args={[0.0009, 0.0013, 0.028, 6]} />
            <meshLambertMaterial color={colors.inkMuted} />
          </mesh>
          {FRONDS.map((a) => (
            <group key={a} position-y={0.028} rotation={[0, a, 0]}>
              <mesh position={[0.005, -0.0012, 0]} rotation={[0, 0, -0.42]}>
                <boxGeometry args={[0.011, 0.0005, 0.0028]} />
                <meshLambertMaterial color={colors.primaryDeep} />
              </mesh>
            </group>
          ))}
        </group>
      ))}
      {/* track */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.0004, -0.108]}>
        <planeGeometry args={[0.3, 0.008]} />
        <meshLambertMaterial color={colors.bgDeep} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* The sensor (gently pulsing)                                         */
/* ------------------------------------------------------------------ */

function Sensor({ rig }: { rig: RigRef }) {
  const rings = useRef<(THREE.Mesh | null)[]>([]);
  const light = useRef<THREE.MeshBasicMaterial>(null);
  const ringGeo = useMemo(() => new THREE.RingGeometry(0.004, 0.005, 48).rotateX(-Math.PI / 2), []);

  useFrame(({ clock }) => {
    const still = rig.current.paused;
    const t = still ? 0.4 : clock.elapsedTime;
    rings.current.forEach((m, i) => {
      if (!m) return;
      const phase = (t / 2.6 + i * 0.5) % 1;
      const s = 1 + phase * 4.5;
      m.scale.set(s, 1, s);
      (m.material as THREE.MeshBasicMaterial).opacity = (1 - phase) * 0.75;
    });
    if (light.current) light.current.color.set(colors.accent).multiplyScalar(still ? 1 : 0.75 + 0.25 * Math.sin(t * 3));
  });

  return (
    <group position={SENSOR_W}>
      <mesh position-y={0.011}>
        <cylinderGeometry args={[0.0007, 0.0007, 0.022, 6]} />
        <meshLambertMaterial color={colors.primaryDeep} />
      </mesh>
      <mesh position-y={0.022}>
        <boxGeometry args={[0.0042, 0.003, 0.003]} />
        <meshLambertMaterial color={colors.primaryDeep} />
      </mesh>
      <mesh position={[0, 0.0262, 0.0012]} rotation-x={-0.6}>
        <boxGeometry args={[0.0065, 0.0003, 0.0042]} />
        <meshLambertMaterial color={colors.ink} />
      </mesh>
      <mesh position-y={0.0245}>
        <sphereGeometry args={[0.001, 10, 8]} />
        <meshBasicMaterial ref={light} color={colors.accent} />
      </mesh>
      {[0, 1].map((i) => (
        <mesh
          key={i}
          ref={(m) => {
            rings.current[i] = m;
          }}
          geometry={ringGeo}
          position-y={0.0042}
        >
          <meshBasicMaterial color={colors.accent} transparent depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Pins (farms) and shortage markers (kitchens)                        */
/* ------------------------------------------------------------------ */

const surplus = farms.map((f) => forecastByFarm(f.id).surplusKg);

/** Per-farm pop-in (0..1) from scroll progress. */
export const pinPop = (p: number, i: number) => ease(seg(p, PIN_START + POP_ORDER[i] * PIN_STEP, PIN_START + POP_ORDER[i] * PIN_STEP + PIN_DUR));

function Pins({ rig, vis }: { rig: RigRef; vis: MutableRefObject<number[]> }) {
  const groups = useRef<(THREE.Group | null)[]>([]);
  const heroRings = useRef<(THREE.Mesh | null)[]>([]);
  const stemGeo = useMemo(() => new THREE.CylinderGeometry(0.022, 0.022, PIN_H, 6).translate(0, PIN_H / 2, 0), []);
  const headGeo = useMemo(() => new THREE.SphereGeometry(0.15, 16, 12), []);
  const ringGeo = useMemo(() => new THREE.RingGeometry(0.2, 0.27, 32).rotateX(-Math.PI / 2), []);
  const pulseGeo = useMemo(() => new THREE.RingGeometry(0.22, 0.27, 40).rotateX(-Math.PI / 2), []);

  useFrame(({ clock }) => {
    const r = rig.current;
    groups.current.forEach((g, i) => {
      if (!g) return;
      const k = pinPop(r.p, i) * vis.current[i];
      const sel = r.selected === farms[i].id ? 1.25 : 1;
      const pop = k * (1 + 0.22 * Math.sin(Math.PI * k)) * (i === HERO_IDX ? 1.3 : 1) * sel;
      g.visible = k > 0.01;
      g.scale.setScalar(Math.max(pop, 0.001));
    });
    const t = r.paused ? 0.3 : clock.elapsedTime;
    heroRings.current.forEach((m, j) => {
      if (!m) return;
      const phase = (t / 2.2 + j * 0.5) % 1;
      const s = 1 + phase * 2.4;
      m.scale.set(s, 1, s);
      (m.material as THREE.MeshBasicMaterial).opacity = (1 - phase) * 0.6;
    });
  });

  return (
    <>
      {FARM_PTS.map((p, i) => (
        <group
          key={p.id}
          ref={(g) => {
            groups.current[i] = g;
          }}
          position={[p.x, TOP_Y, -p.y]}
          visible={false}
        >
          <mesh geometry={stemGeo}>
            <meshLambertMaterial color={colors.primaryDeep} />
          </mesh>
          <mesh geometry={headGeo} position-y={PIN_H + 0.06}>
            <meshLambertMaterial color={colors.primary} />
          </mesh>
          {surplus[i] > 0 ? (
            <mesh geometry={ringGeo} position-y={0.004}>
              <meshBasicMaterial color={colors.accent} transparent opacity={0.95} depthWrite={false} />
            </mesh>
          ) : null}
          {i === HERO_IDX
            ? [0, 1].map((j) => (
                <mesh
                  key={j}
                  ref={(m) => {
                    heroRings.current[j] = m;
                  }}
                  geometry={pulseGeo}
                  position-y={0.006}
                >
                  <meshBasicMaterial color={colors.primary} transparent depthWrite={false} />
                </mesh>
              ))
            : null}
        </group>
      ))}
    </>
  );
}

const shortageIdx = establishments.map((e, i) => (e.shortages.length ? i : -1)).filter((i) => i >= 0);

function Kitchens({ rig }: { rig: RigRef }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const geo = useMemo(() => new THREE.SphereGeometry(0.1, 12, 8), []);
  const o = useMemo(() => new THREE.Object3D(), []);
  const vis = useRef(shortageIdx.map(() => 1));

  useFrame((_, dt) => {
    const m = ref.current;
    if (!m) return;
    const r = rig.current;
    const k = ease(seg(r.p, EST_IN[0], EST_IN[1]));
    shortageIdx.forEach((ei, j) => {
      const want = r.filter === null || establishments[ei].shortages.some((s) => s.crop === r.filter) ? 1 : 0;
      vis.current[j] = r.paused ? want : damp(vis.current[j], want, 10, dt);
      const p = EST_PTS[ei];
      o.position.set(p.x, TOP_Y + 0.1, -p.y);
      o.scale.setScalar(Math.max(0.001, k * vis.current[j]));
      o.updateMatrix();
      m.setMatrixAt(j, o.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={ref} args={[geo, undefined, shortageIdx.length]} frustumCulled={false}>
      <meshLambertMaterial color={colors.alert} />
    </instancedMesh>
  );
}

/* ------------------------------------------------------------------ */
/* Camera, fog, labels: everything driven by scroll progress           */
/* ------------------------------------------------------------------ */

const KF = {
  close: { d: 0.3, el: 0.2, az: 0.62 },
  fields: { d: 3.4, el: 0.62, az: 0.42 },
  map: { d: 35, el: 1.0, az: 0.08 },
};

function CameraRig({ rig, vis, onReady }: { rig: RigRef; vis: MutableRefObject<number[]>; onReady: () => void }) {
  const ready = useRef(false);
  const scene = useThree((s) => s.scene);
  const s = useRef({ focus: 0, fx: H.x, fz: H.z, az: 0, el: 0, zoom: 1, sx: 0, sy: 0, init: false });
  const tgt = useMemo(() => new THREE.Vector3(), []);
  const tmp = useMemo(() => new THREE.Vector3(), []);
  const lastLabel = useRef<string[]>([]);

  useEffect(() => {
    scene.fog = new THREE.Fog(colors.accentSoft, 1, 10);
    return () => {
      scene.fog = null;
    };
  }, [scene]);

  useFrame((state, rawDt) => {
    const dt = Math.min(rawDt, 0.1);
    const r = rig.current;
    const st = s.current;
    const snap = r.paused || !st.init;
    st.init = true;

    r.p = snap ? r.target : damp(r.p, r.target, 7, dt);
    if (Math.abs(r.p - r.target) < 1e-4) r.p = r.target;
    const p = r.p;

    // filter visibility per farm
    for (let i = 0; i < farms.length; i++) {
      const want = r.filter === null || farms[i].crop === r.filter ? 1 : 0;
      vis.current[i] = snap ? want : damp(vis.current[i], want, 10, dt);
    }

    const cam = state.camera as THREE.PerspectiveCamera;
    const W = state.size.width;
    const Hh = state.size.height;
    const aspect = W / Math.max(1, Hh);

    const k1 = ease(seg(p, 0.03, P_FIELDS));
    const k2 = ease(seg(p, P_FIELDS, P_MAP));
    const mapK = seg(p, P_MAP - 0.04, P_MAP);

    // user controls only act on the finished map
    const rate = snap ? 1000 : 9;
    st.az = damp(st.az, r.orbitAz * mapK, rate, dt);
    st.el = damp(st.el, r.orbitEl * mapK, rate, dt);
    st.zoom = damp(st.zoom, lerp(1, r.zoom, mapK), rate, dt);
    const sel = r.selected ? farms.findIndex((f) => f.id === r.selected) : -1;
    if (sel >= 0) {
      st.fx = snap || st.focus < 0.02 ? FARM_PTS[sel].x : damp(st.fx, FARM_PTS[sel].x, 6, dt);
      st.fz = snap || st.focus < 0.02 ? -FARM_PTS[sel].y : damp(st.fz, -FARM_PTS[sel].y, 6, dt);
    }
    st.focus = damp(st.focus, sel >= 0 ? mapK : 0, snap ? 1000 : 5, dt);

    const mapD = (aspect < 0.8 ? 54 : aspect < 1.2 ? 42 : KF.map.d) * st.zoom * lerp(1, 0.6, st.focus);
    const d = p < P_FIELDS ? expLerp(KF.close.d, KF.fields.d, k1) : expLerp(KF.fields.d, mapD, k2);
    const el = Math.min(1.35, lerp(lerp(KF.close.el, KF.fields.el, k1), KF.map.el, k2) + st.el);
    const az = lerp(lerp(KF.close.az, KF.fields.az, k1), KF.map.az, k2) + st.az;

    // look target: sensor -> farm -> centre of Qatar (or the selected farm)
    tgt.copy(SENSOR_W).setY(SENSOR_W.y + 0.012).lerp(H, k1).lerp(MAP_CENTRE, k2);
    tmp.set(st.fx, TOP_Y, st.fz);
    tgt.lerp(tmp, 0.7 * st.focus);

    const ce = Math.cos(el);
    cam.position.set(tgt.x + d * Math.sin(az) * ce, tgt.y + d * Math.sin(el), tgt.z + d * Math.cos(az) * ce);
    cam.near = Math.max(0.004, d * 0.02);
    cam.far = Math.max(60, d * 14);

    // view shift: opening shot clears the headline, the map makes room for the farm card
    const shiftK = ease(seg(p, 0.08, 0.45));
    st.sx = damp(st.sx, lerp(r.startShiftX, r.shiftX, shiftK), snap ? 1000 : 6, dt);
    st.sy = damp(st.sy, lerp(r.startShiftY, r.shiftY, shiftK), snap ? 1000 : 6, dt);
    cam.setViewOffset(W, Hh, -st.sx * W, -st.sy * Hh, W, Hh);
    cam.lookAt(tgt);
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();

    const fog = scene.fog as THREE.Fog | null;
    if (fog) {
      fog.near = d * 1.8;
      fog.far = d * 9;
    }

    // DOM labels
    for (let i = 0; i < farms.length; i++) {
      const el2 = r.labels[i];
      if (!el2) continue;
      const k = pinPop(p, i) * vis.current[i];
      const fp = FARM_PTS[i];
      const scale = i === HERO_IDX ? 1.3 : 1;
      tmp.set(fp.x, TOP_Y + (PIN_H + 0.06) * scale, -fp.y).project(cam);
      const x = Math.round((tmp.x * 0.5 + 0.5) * W);
      const y = Math.round((-tmp.y * 0.5 + 0.5) * Hh);
      const key = `${x},${y},${k.toFixed(2)}`;
      if (lastLabel.current[i] === key) continue;
      lastLabel.current[i] = key;
      el2.style.transform = `translate3d(${x}px,${y}px,0)`;
      el2.style.opacity = String(clamp01(k * 1.2));
      el2.style.visibility = k > 0.05 ? "visible" : "hidden";
    }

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

export function FarmScene({ rig, onReady }: { rig: RigRef; onReady: () => void }) {
  const invalidate = useThree((s) => s.invalidate);
  const vis = useRef(farms.map(() => 1));

  useEffect(() => {
    const r = rig.current;
    r.invalidate = invalidate;
    // demand mode (motion paused): draw the first frames ourselves
    invalidate();
    const id = window.setTimeout(() => invalidate(), 120);
    return () => {
      window.clearTimeout(id);
      r.invalidate = null;
    };
  }, [rig, invalidate]);

  return (
    <>
      <hemisphereLight args={[colors.white, colors.sandDeep, 1.25]} />
      <directionalLight color={colors.accentSoft} intensity={2.3} position={[-60, 26, 34]} />
      <Sky />
      <CameraRig rig={rig} vis={vis} onReady={onReady} />
      <Land />
      <Fields />
      <Dunes rig={rig} />
      <Scrub />
      <Farm />
      <Sensor rig={rig} />
      <Pins rig={rig} vis={vis} />
      <Kitchens rig={rig} />
    </>
  );
}
