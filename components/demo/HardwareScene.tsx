"use client";

/** Loaded with next/dynamic (ssr: false). Matte materials only, no glow, drag-to-rotate within a narrow arc. */
import { Canvas } from "@react-three/fiber";
import { Html, OrbitControls } from "@react-three/drei";
import { FieldNode, GradingStation, type FieldNodePart, type GradingStationPart } from "@/components/hardware";
import { scene } from "@/lib/tokens";

export type SceneProps = {
  device: "field-node" | "grading-station";
  highlight: string | null;
  /** Mono readout anchored to the highlighted part. */
  label: string | null;
  /** Render continuously (running, motion allowed); otherwise draw only on change. */
  live: boolean;
};

const NODE_ANCHOR: Record<FieldNodePart, [number, number, number]> = {
  spike: [0.04, 0.3, 0],
  enclosure: [0.14, 0.78, 0.08],
  vent: [0.09, 0.69, 0.09],
  solar: [0.18, 1.0, 0],
  antenna: [0.18, 1.0, 0],
  led: [0.1, 0.87, 0.09],
};
const STATION_ANCHOR: Record<GradingStationPart, [number, number, number]> = {
  tray: [-0.9, 0.9, 0.25],
  "load-cell": [-0.2, 0.92, 0.15],
  camera: [-0.25, 1.52, 0.05],
  refractometer: [0.75, 0.97, 0.22],
  probe: [0.7, 1.2, 0],
  screen: [0.85, 1.25, -0.3],
};

function Row() {
  // A short tomato row: matte soil bed with a line of plants either side of the node.
  const plants = [-1.2, -0.7, -0.2, 0.5, 1.0, 1.5];
  return (
    <group>
      <mesh position={[0, -0.03, 0]} receiveShadow>
        <boxGeometry args={[4.2, 0.06, 1.3]} />
        <meshStandardMaterial color={scene.soil} roughness={1} metalness={0} />
      </mesh>
      {plants.map((x, i) => (
        <group key={x} position={[x, 0, i % 2 ? -0.35 : 0.35]}>
          <mesh position={[0, 0.3, 0]}>
            <cylinderGeometry args={[0.012, 0.016, 0.6, 6]} />
            <meshStandardMaterial color="#4a7a2a" roughness={1} />
          </mesh>
          <mesh position={[0, 0.58, 0]}>
            <sphereGeometry args={[0.14, 12, 10]} />
            <meshStandardMaterial color="#3F8A06" roughness={1} />
          </mesh>
          <mesh position={[0.07, 0.3, 0.06]}>
            <sphereGeometry args={[0.055, 10, 8]} />
            <meshStandardMaterial color="#C2410C" roughness={0.9} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Floor() {
  return (
    <mesh position={[0, -0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[6, 4]} />
      <meshStandardMaterial color={scene.land} roughness={1} />
    </mesh>
  );
}

function Tag({ at, text, flip }: { at: [number, number, number]; text: string; flip?: boolean }) {
  return (
    <Html position={at} zIndexRange={[10, 0]} style={{ pointerEvents: "none" }}>
      <div
        style={{
          marginLeft: flip ? -16 : 16,
          transform: flip ? "translate(-100%, -50%)" : "translateY(-50%)",
          whiteSpace: "nowrap",
          fontFamily: "var(--font-mono)",
          fontSize: 12,
          lineHeight: "16px",
          fontWeight: 500,
          padding: "2px 8px",
          borderRadius: 6,
          background: "var(--surface-100)",
          color: "var(--ink)",
          border: "1px solid var(--line-strong)",
        }}
      >
        {text}
      </div>
    </Html>
  );
}

export default function HardwareScene({ device, highlight, label, live }: SceneProps) {
  const isNode = device === "field-node";
  const anchor = highlight ? (isNode ? NODE_ANCHOR[highlight as FieldNodePart] : STATION_ANCHOR[highlight as GradingStationPart]) : undefined;
  return (
    <Canvas
      frameloop={live ? "always" : "demand"}
      dpr={[1, 1.75]}
      camera={isNode ? { position: [1.6, 1.1, 2.1], fov: 34 } : { position: [2.3, 1.7, 2.8], fov: 34 }}
      gl={{ antialias: true, alpha: true }}
    >
      <hemisphereLight args={["#ffffff", "#d9d5c8", 1.1]} />
      <directionalLight position={[3, 5, 3]} intensity={1.4} />
      {isNode ? (
        <>
          <Row />
          <FieldNode highlight={(highlight as FieldNodePart | null) ?? null} />
        </>
      ) : (
        <>
          <Floor />
          <GradingStation highlight={(highlight as GradingStationPart | null) ?? null} crate />
        </>
      )}
      {anchor && label ? <Tag at={anchor} text={label} flip={!isNode && anchor[0] > 0.5} /> : null}
      <OrbitControls
        target={isNode ? [0, 0.55, 0] : [0, 0.9, 0]}
        enableZoom={false}
        enablePan={false}
        enableDamping={false}
        minPolarAngle={Math.PI / 3.2}
        maxPolarAngle={Math.PI / 2.1}
        minAzimuthAngle={-Math.PI / 3}
        maxAzimuthAngle={Math.PI / 3}
      />
    </Canvas>
  );
}
