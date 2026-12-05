"use client";

import type { ThreeElements } from "@react-three/fiber";
import { useHardwareKit } from "./kit";
import { Prim } from "./Prim";
import type { FieldNodePart } from "./parts";

export type FieldNodeProps = Omit<ThreeElements["group"], "scale" | "children"> & {
  /** Uniform scale. 1 is about 1.1 units tall (read as metres), spike tip at y = -0.3. */
  scale?: number;
  /** Part to emphasise (takes the highlight material). Null or omitted: none. */
  highlight?: FieldNodePart | null;
};

/** Height of the node above the ground at scale 1, for anchoring labels. */
export const FIELD_NODE_HEIGHT = 1.12;

/**
 * ESP32 sensor stake for a greenhouse row: ground spike, sealed enclosure with a gas
 * vent grille, an angled solar panel, a short antenna and a status LED.
 * Origin sits at ground level; +z is the front (vent and LED face it).
 */
export function FieldNode({ scale = 1, highlight = null, ...group }: FieldNodeProps) {
  const kit = useHardwareKit();
  const lit = (id: FieldNodePart) => highlight === id;
  const P = { kit };

  return (
    <group {...group} scale={scale}>
      {/* spike: tapered tip below ground, mast above */}
      <Prim {...P} shape="cone" mat="metal" lit={lit("spike")} pos={[0, -0.15, 0]} size={[0.07, 0.3, 0.07]} rot={[Math.PI, 0, 0]} />
      <Prim {...P} shape="cyl" mat="metal" lit={lit("spike")} pos={[0, 0.3, 0]} size={[0.05, 0.6, 0.05]} />

      {/* sealed enclosure */}
      <Prim {...P} shape="box" mat="body" lit={lit("enclosure")} pos={[0, 0.75, 0]} size={[0.26, 0.34, 0.16]} />
      <Prim {...P} shape="box" mat="metal" lit={lit("enclosure")} pos={[0, 0.927, 0]} size={[0.28, 0.012, 0.18]} />

      {/* gas vent grille on the front face */}
      <Prim {...P} shape="box" mat="dark" lit={lit("vent")} pos={[0, 0.69, 0.081]} size={[0.16, 0.14, 0.008]} />
      {[0.65, 0.68, 0.71, 0.74].map((y) => (
        <Prim key={y} {...P} shape="box" mat="metal" lit={lit("vent")} pos={[0, y, 0.088]} size={[0.14, 0.016, 0.012]} />
      ))}

      {/* solar panel, angled toward the front */}
      <group position={[0, 0.975, -0.02]} rotation={[-0.45, 0, 0]}>
        <Prim {...P} shape="box" mat="metal" lit={lit("solar")} pos={[0, 0, 0]} size={[0.34, 0.014, 0.24]} />
        <Prim {...P} shape="box" mat="panel" lit={lit("solar")} pos={[0, 0.004, 0]} size={[0.31, 0.02, 0.21]} />
      </group>

      {/* antenna on the right shoulder */}
      <Prim {...P} shape="cyl" mat="dark" lit={lit("antenna")} pos={[0.165, 0.99, 0]} size={[0.014, 0.26, 0.014]} rot={[0, 0, -0.25]} />
      <Prim {...P} shape="sphere" mat="dark" lit={lit("antenna")} pos={[0.14, 0.87, 0]} size={[0.04, 0.04, 0.04]} />

      {/* status LED: matte field green in a chalk bezel */}
      <Prim {...P} shape="sphere" mat="chalk" lit={lit("led")} pos={[0.085, 0.865, 0.082]} size={[0.044, 0.044, 0.02]} />
      <Prim {...P} shape="sphere" mat="led" lit={lit("led")} pos={[0.085, 0.865, 0.09]} size={[0.03, 0.03, 0.02]} />
    </group>
  );
}
