"use client";

import type { RefObject } from "react";
import { Canvas } from "@react-three/fiber";
import { QatarScene } from "./QatarScene";

type Props = {
  /** Motion paused (user toggle or prefers-reduced-motion): clock frozen. */
  paused: boolean;
  /** Render loop running (not paused and hero in view). */
  active: boolean;
  onReady: () => void;
  onError: () => void;
  labelRef: RefObject<HTMLDivElement | null>;
};

export default function HeroCanvas({ paused, active, onReady, onError, labelRef }: Props) {
  return (
    <Canvas
      frameloop={active ? "always" : "demand"}
      dpr={[1, 2]}
      flat
      gl={{ antialias: true, powerPreference: "high-performance" }}
      camera={{ fov: 30, near: 1, far: 240, position: [0, 22, 18] }}
      style={{ position: "absolute", inset: 0 }}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
          onError();
        });
      }}
    >
      <QatarScene paused={paused} onReady={onReady} labelRef={labelRef} />
    </Canvas>
  );
}
