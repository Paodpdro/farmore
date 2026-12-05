"use client";
/* eslint-disable react-hooks/immutability -- three.js objects (camera, scene, rig) are mutated in the render loop by design */

import { useEffect, useMemo, useRef, type MutableRefObject, type ReactNode } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Html, RoundedBox } from "@react-three/drei";
import { Color, MathUtils, PMREMGenerator, type Group } from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { colors } from "@/lib/tokens";
import { MODULE_PARTS, type ModulePartId } from "./module-parts";

/** Shared between the DOM wrapper (drag) and the scene. */
export type ModuleRig = { dragYaw: number; dragPitch: number; dragging: boolean; invalidate?: () => void };

type Props = {
  rig: MutableRefObject<ModuleRig>;
  exploded: boolean;
  active: ModulePartId | null;
  onSelect: (id: ModulePartId) => void;
  /** run the render loop (in view, motion allowed); otherwise render on demand */
  animate: boolean;
  onReady: () => void;
};

/* ---------- materials (token colours only) ---------- */

function useMaterials() {
  return useMemo(
    () => ({
      shell: { color: colors.bgDeep, roughness: 0.7, metalness: 0 },
      lid: { color: colors.bg, roughness: 0.66, metalness: 0 },
      dark: { color: colors.ink, roughness: 0.55, metalness: 0.1 },
      metal: { color: colors.line, roughness: 0.32, metalness: 0.9 },
      pcb: { color: colors.forest, roughness: 0.6, metalness: 0.05 },
    }),
    [],
  );
}

/* ---------- a part that glides between its closed and exploded positions ---------- */

type Vec = [number, number, number];

function Part({
  id,
  closed,
  open,
  exploded,
  animate,
  hotspot,
  active,
  onSelect,
  children,
  outside = false,
}: {
  id: ModulePartId;
  closed: Vec;
  open: Vec;
  exploded: boolean;
  animate: boolean;
  hotspot: Vec;
  active: ModulePartId | null;
  onSelect: (id: ModulePartId) => void;
  children: ReactNode;
  /** hotspot visible while the module is closed (outside parts only) */
  outside?: boolean;
}) {
  const ref = useRef<Group>(null);
  const invalidate = useThree((s) => s.invalidate);
  const target = exploded ? open : closed;
  useFrame((_, dt) => {
    const g = ref.current;
    if (!g) return;
    const k = animate ? 1 - Math.exp(-dt * 3.2) : 1;
    g.position.x = MathUtils.lerp(g.position.x, target[0], k);
    g.position.y = MathUtils.lerp(g.position.y, target[1], k);
    g.position.z = MathUtils.lerp(g.position.z, target[2], k);
  });
  useEffect(() => invalidate(), [exploded, invalidate]);
  const part = MODULE_PARTS.find((p) => p.id === id)!;
  const on = active === id;
  return (
    <group ref={ref} position={closed}>
      {children}
      <Html position={hotspot} center zIndexRange={[30, 0]}>
        <button
          tabIndex={outside || exploded ? 0 : -1}
          aria-hidden={outside || exploded ? undefined : true}
          type="button"
          onClick={() => onSelect(id)}
          aria-label={`${part.name}: ${part.line}`}
          aria-pressed={on}
          className={`flex size-8 items-center justify-center rounded-full border text-sm font-medium tabular-nums shadow-sm transition-[opacity,background-color,border-color] duration-500 ${
            outside || exploded ? "opacity-100" : "pointer-events-none opacity-0"
          } ${
            on ? "border-primary bg-primary text-white" : "border-line bg-white/90 text-ink hover:border-primary"
          }`}
        >
          {part.n}
        </button>
      </Html>
    </group>
  );
}

/* ---------- the module ---------- */

function ModuleModel({ rig, exploded, active, onSelect, animate }: Omit<Props, "onReady">) {
  const m = useMaterials();
  const turn = useRef<Group>(null);
  const t0 = useRef(0);
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    rig.current.invalidate = invalidate;
  }, [rig, invalidate]);

  useFrame((_, dt) => {
    const g = turn.current;
    if (!g) return;
    const r = rig.current;
    if (animate && !r.dragging) t0.current += dt;
    const sway = animate ? Math.sin(t0.current * 0.25) * 0.55 : 0;
    const k = animate ? 1 - Math.exp(-dt * 4) : 1;
    g.rotation.y = MathUtils.lerp(g.rotation.y, -0.5 + sway + r.dragYaw, k);
    g.rotation.x = MathUtils.lerp(g.rotation.x, r.dragPitch, k);
  });

  const common = { exploded, animate, active, onSelect };

  return (
    <group ref={turn}>
      {/* enclosure */}
      <RoundedBox args={[2.4, 1, 1.6]} radius={0.08} smoothness={4} position={[0, 0.5, 0]} castShadow>
        <meshStandardMaterial {...m.shell} />
      </RoundedBox>
      {/* seam and feet */}
      <mesh position={[0, 0.16, 0.801]}>
        <boxGeometry args={[2.1, 0.012, 0.004]} />
        <meshStandardMaterial {...m.lid} />
      </mesh>
      {[-1, 1].map((sx) =>
        [-1, 1].map((sz) => (
          <mesh key={`${sx}${sz}`} position={[sx * 1.0, -0.02, sz * 0.62]}>
            <cylinderGeometry args={[0.08, 0.08, 0.04, 20]} />
            <meshStandardMaterial {...m.dark} />
          </mesh>
        )),
      )}

      {/* status LED, on the front face */}
      <Part id="led" outside closed={[0.95, 0.82, 0.805]} open={[0.95, 0.82, 0.805]} hotspot={[0.22, 0.1, 0]} {...common}>
        <mesh>
          <sphereGeometry args={[0.035, 20, 12]} />
          <meshStandardMaterial color={colors.primary} emissive={new Color(colors.primary)} emissiveIntensity={1.6} roughness={0.3} />
        </mesh>
      </Part>

      {/* lid, carrying the camera turret */}
      <group>
        <Part id="camera" outside closed={[0, 1.08, 0]} open={[0, 2.55, -0.1]} hotspot={[0.42, 0.32, 0.3]} {...common}>
          <RoundedBox args={[2.46, 0.16, 1.66]} radius={0.06} smoothness={4} castShadow>
            <meshStandardMaterial {...m.lid} />
          </RoundedBox>
          <group position={[0, 0.15, 0.3]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.22, 0.25, 0.16, 48]} />
              <meshStandardMaterial {...m.metal} roughness={0.4} />
            </mesh>
            <group position={[0, 0.06, 0.12]} rotation={[0.9, 0, 0]}>
              <mesh>
                <cylinderGeometry args={[0.13, 0.13, 0.06, 40]} />
                <meshStandardMaterial {...m.dark} />
              </mesh>
              <mesh position={[0, 0.035, 0]} scale={[1, 0.35, 1]}>
                <sphereGeometry args={[0.105, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2]} />
                <meshPhysicalMaterial color={colors.ink} roughness={0.04} metalness={0.2} clearcoat={1} clearcoatRoughness={0.02} />
              </mesh>
            </group>
          </group>
        </Part>
      </group>

      {/* weighing platform on its load cell */}
      <Part id="loadcell" closed={[0, 0.62, 0]} open={[0, 1.6, 0.05]} hotspot={[-0.55, 0.12, 0.45]} {...common}>
        <mesh castShadow>
          <boxGeometry args={[1.5, 0.05, 1.0]} />
          <meshStandardMaterial {...m.metal} />
        </mesh>
        <mesh position={[0, -0.12, 0]}>
          <boxGeometry args={[0.8, 0.12, 0.16]} />
          <meshStandardMaterial {...m.metal} roughness={0.45} />
        </mesh>
        {[-0.3, 0.3].map((x) => (
          <mesh key={x} position={[x, -0.05, 0]}>
            <cylinderGeometry args={[0.035, 0.035, 0.06, 16]} />
            <meshStandardMaterial {...m.dark} />
          </mesh>
        ))}
      </Part>

      {/* firmness probe */}
      <Part id="probe" closed={[0.78, 0.62, -0.42]} open={[1.75, 2.1, -0.5]} hotspot={[0.25, 0.1, 0]} {...common}>
        <mesh>
          <cylinderGeometry args={[0.08, 0.08, 0.3, 28]} />
          <meshStandardMaterial {...m.dark} />
        </mesh>
        <mesh position={[0, -0.32, 0]}>
          <cylinderGeometry args={[0.022, 0.022, 0.36, 16]} />
          <meshStandardMaterial {...m.metal} />
        </mesh>
        <mesh position={[0, -0.51, 0]}>
          <sphereGeometry args={[0.04, 20, 12]} />
          <meshStandardMaterial {...m.metal} />
        </mesh>
      </Part>

      {/* Brix sensor (refractometer) */}
      <Part id="brix" closed={[0.78, 0.25, 0.42]} open={[1.95, 1.3, 0.75]} hotspot={[0.3, 0.12, 0]} {...common}>
        <mesh castShadow>
          <boxGeometry args={[0.36, 0.14, 0.3]} />
          <meshStandardMaterial {...m.metal} roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.075, 0]}>
          <boxGeometry args={[0.2, 0.02, 0.14]} />
          <meshPhysicalMaterial color={colors.seaDeep} roughness={0.05} metalness={0} clearcoat={1} />
        </mesh>
      </Part>

      {/* circuit board */}
      <Part id="board" closed={[-0.75, 0.25, 0]} open={[-1.95, 1.4, 0.35]} hotspot={[-0.1, 0.18, 0.3]} {...common}>
        <mesh castShadow>
          <boxGeometry args={[0.75, 0.035, 0.55]} />
          <meshStandardMaterial {...m.pcb} />
        </mesh>
        {[
          [-0.15, 0.03, -0.08, 0.22, 0.03, 0.16],
          [0.18, 0.03, 0.12, 0.12, 0.025, 0.12],
          [0.2, 0.03, -0.15, 0.08, 0.02, 0.06],
        ].map(([x, y, z, w, h, d], i) => (
          <mesh key={i} position={[x, y, z]}>
            <boxGeometry args={[w, h, d]} />
            <meshStandardMaterial {...m.dark} />
          </mesh>
        ))}
      </Part>
    </group>
  );
}

function Environment() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pm = new PMREMGenerator(gl);
    const env = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;
    scene.environmentIntensity = 0.55;
    return () => {
      scene.environment = null;
      env.dispose();
      pm.dispose();
    };
  }, [gl, scene]);
  return null;
}

/** Frames the closed or exploded module. */
function CameraRig({ exploded, animate }: { exploded: boolean; animate: boolean }) {
  const camera = useThree((s) => s.camera);
  const size = useThree((s) => s.size);
  useFrame((_, dt) => {
    const k = animate ? 1 - Math.exp(-dt * 3) : 1;
    const narrow = size.width < 520 ? 1.25 : 1;
    const d = (exploded ? 9.4 : 6.2) * narrow;
    const ty = exploded ? 1.45 : 0.65;
    camera.position.x = MathUtils.lerp(camera.position.x, d * 0.5, k);
    camera.position.y = MathUtils.lerp(camera.position.y, ty + d * 0.42, k);
    camera.position.z = MathUtils.lerp(camera.position.z, d * 0.76, k);
    camera.lookAt(0, ty, 0);
  });
  return null;
}

function Ready({ onReady }: { onReady: () => void }) {
  const done = useRef(false);
  useFrame(() => {
    if (done.current) return;
    done.current = true;
    onReady();
  });
  return null;
}

export default function ModuleCanvas({ rig, exploded, active, onSelect, animate, onReady }: Props) {
  return (
    <Canvas
      frameloop={animate ? "always" : "demand"}
      dpr={[1, 2]}
      shadows
      gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }}
      camera={{ fov: 30, near: 0.1, far: 60, position: [3.1, 3.3, 4.7] }}
      style={{ position: "absolute", inset: 0 }}
    >
      <Environment />
      <ambientLight intensity={0.12} />
      <directionalLight position={[4, 7, 3]} intensity={2.2} castShadow shadow-mapSize={[1024, 1024]} />
      <directionalLight position={[-5, 3, 2]} intensity={0.45} />
      <ModuleModel rig={rig} exploded={exploded} active={active} onSelect={onSelect} animate={animate} />
      <ContactShadows position={[0, -0.04, 0]} opacity={0.35} scale={7} blur={2.6} far={3} color={colors.ink} frames={animate ? Infinity : 1} />
      <CameraRig exploded={exploded} animate={animate} />
      <Ready onReady={onReady} />
    </Canvas>
  );
}
