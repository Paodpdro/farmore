"use client";

import type { MutableRefObject } from "react";
import { Canvas } from "@react-three/fiber";
import { FarmScene } from "./FarmScene";
import type { Rig } from "./rig";

type Props = {
  rig: MutableRefObject<Rig>;
  /** render loop running (hero in view and motion allowed); otherwise frames on demand */
  active: boolean;
  onReady: () => void;
  onError: () => void;
};

export default function HeroCanvas({ rig, active, onReady, onError }: Props) {
  return (
    <Canvas
      frameloop={active ? "always" : "demand"}
      dpr={[1, 2]}
      flat
      gl={{ antialias: true, powerPreference: "high-performance", logarithmicDepthBuffer: true }}
      camera={{ fov: 32, near: 0.005, far: 400, position: [0, 1, 1] }}
      style={{ position: "absolute", inset: 0 }}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
          onError();
        });
      }}
    >
      <FarmScene rig={rig} onReady={onReady} />
    </Canvas>
  );
}
