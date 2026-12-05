"use client";

import type { RefObject } from "react";
import { Canvas } from "@react-three/fiber";
import { QatarScene } from "./QatarScene";

type Props = {
  /** Motion paused (user toggle or prefers-reduced-motion): starts on the final frame. */
  paused: boolean;
  /** Render loop allowed to run (not paused and hero in view). */
  active: boolean;
  onReady: () => void;
  onError: () => void;
  onStep: (n: 1 | 2 | 3) => void;
  labelsRef: RefObject<HTMLDivElement | null>;
};

const noop = () => {};

export default function HeroCanvas({ paused, active, onReady, onError, onStep, labelsRef }: Props) {
  // The story loops while the hero is in view and motion is on; otherwise it redraws on demand only.

  return (
    <Canvas
      frameloop={active ? "always" : "demand"}
      dpr={[1, 2]}
      flat
      gl={{ antialias: true, powerPreference: "high-performance" }}
      camera={{ fov: 30, near: 0.5, far: 200, position: [0, 22, 18] }}
      style={{ position: "absolute", inset: 0 }}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
          onError();
        });
      }}
    >
      <QatarScene paused={paused} onReady={onReady} onStep={onStep} onDone={noop} labelsRef={labelsRef} />
    </Canvas>
  );
}
