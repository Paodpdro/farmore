"use client";

import { useEffect } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { FieldNode, GradingStation } from "@/components/hardware";
import type { FieldNodePart, GradingStationPart } from "@/components/hardware";
import { scene } from "@/lib/tokens";

export type Device = "field-node" | "grading-station";

type Props = {
  device: Device;
  highlight: string | null;
  /** Drag to rotate. Off when motion is paused or reduced: the view stays static. */
  interactive: boolean;
  onReady: () => void;
  onError: () => void;
};

const CAMERA = {
  "field-node": { position: [1.7, 1.15, 2.7] as const, target: [0, 0.5, 0] as const, fov: 30 },
  "grading-station": { position: [3.3, 2.3, 4.4] as const, target: [0, 0.65, 0] as const, fov: 30 },
};

function Ready({ onReady }: { onReady: () => void }) {
  useEffect(() => {
    onReady();
  }, [onReady]);
  return null;
}

/**
 * One hardware model in its own canvas. Renders on demand: a frame is drawn when the
 * highlight changes or while the user drags (OrbitControls invalidates on change).
 */
export default function HardwareCanvas({ device, highlight, interactive, onReady, onError }: Props) {
  const cam = CAMERA[device];
  return (
    <Canvas
      frameloop="demand"
      dpr={[1, 2]}
      flat
      gl={{ antialias: true }}
      camera={{ fov: cam.fov, near: 0.1, far: 50, position: [...cam.position] }}
      style={{ position: "absolute", inset: 0, touchAction: "pan-y" }}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
          onError();
        });
      }}
    >
      <hemisphereLight args={["#ffffff", scene.landSide, 1.15]} />
      <directionalLight position={[3, 5, 4]} intensity={1.6} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, device === "field-node" ? 0 : -0.002, 0]}>
        <circleGeometry args={[device === "field-node" ? 1.3 : 2.4, 48]} />
        <meshLambertMaterial color={scene.land} />
      </mesh>
      {device === "field-node" ? (
        <FieldNode highlight={highlight as FieldNodePart | null} />
      ) : (
        <GradingStation highlight={highlight as GradingStationPart | null} />
      )}
      <OrbitControls
        target={[...cam.target]}
        enabled={interactive}
        enablePan={false}
        enableZoom={false}
        enableDamping
        dampingFactor={0.12}
        rotateSpeed={0.6}
        minPolarAngle={Math.PI * 0.18}
        maxPolarAngle={Math.PI * 0.49}
        minAzimuthAngle={-Math.PI * 0.45}
        maxAzimuthAngle={Math.PI * 0.45}
      />
      <Ready onReady={onReady} />
    </Canvas>
  );
}
