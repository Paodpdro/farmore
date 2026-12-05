"use client";

import { useLayoutEffect, useRef } from "react";
import * as THREE from "three";
import type { ThreeElements } from "@react-three/fiber";
import { useHardwareKit } from "./kit";
import { Prim } from "./Prim";
import type { GradingStationPart } from "./parts";

export type GradingStationProps = Omit<ThreeElements["group"], "scale" | "children"> & {
  /** Uniform scale. 1 is about 2 units long and 1.6 high (read as metres). */
  scale?: number;
  /** Part to emphasise (takes the highlight material). Null or omitted: none. */
  highlight?: GradingStationPart | null;
  /** Show a crate of produce on the load cell. Default true. */
  crate?: boolean;
};

/** Crate contents, placed once: [x, y, z] offsets from the crate centre, two layers. */
const PRODUCE: [number, number, number][] = (() => {
  const out: [number, number, number][] = [];
  for (let r = 0; r < 3; r++)
    for (let c = 0; c < 4; c++) out.push([(c - 1.5) * 0.085 + (r % 2) * 0.01, 0, (r - 1) * 0.085]);
  for (let r = 0; r < 2; r++)
    for (let c = 0; c < 3; c++) out.push([(c - 1) * 0.09, 0.062, (r - 0.5) * 0.085]);
  return out;
})();

function Produce() {
  const kit = useHardwareKit();
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    const o = new THREE.Object3D();
    PRODUCE.forEach((p, i) => {
      o.position.set(p[0], p[1], p[2]);
      o.scale.setScalar(0.082);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
  }, []);
  return <instancedMesh ref={ref} args={[kit.geo.sphere, kit.mat.tomato, PRODUCE.length]} frustumCulled={false} />;
}

/**
 * Hub grading station: a short conveyor on a frame with a load-cell plate, an overhead
 * camera arm, a refractometer, a firmness probe and a screen. Origin at floor level,
 * centred on the table; +z is the front, the belt runs along x.
 */
export function GradingStation({ scale = 1, highlight = null, crate = true, ...group }: GradingStationProps) {
  const kit = useHardwareKit();
  const lit = (id: GradingStationPart) => highlight === id;
  const P = { kit };

  return (
    <group {...group} scale={scale}>
      {/* frame: table top, four legs, lower shelf */}
      <Prim {...P} shape="box" mat="plastic" pos={[0, 0.8, 0]} size={[2, 0.05, 0.8]} />
      {[-0.95, 0.95].flatMap((x) =>
        [-0.35, 0.35].map((z) => <Prim key={`${x}${z}`} {...P} shape="box" mat="metal" pos={[x, 0.4, z]} size={[0.05, 0.8, 0.05]} />),
      )}
      <Prim {...P} shape="box" mat="metal" pos={[0, 0.22, 0]} size={[1.9, 0.03, 0.7]} />

      {/* tray: belt, side rails, end rollers */}
      <Prim {...P} shape="box" mat="dark" lit={lit("tray")} pos={[-0.3, 0.84, 0]} size={[1.2, 0.03, 0.5]} />
      {[-0.265, 0.265].map((z) => (
        <Prim key={z} {...P} shape="box" mat="metal" lit={lit("tray")} pos={[-0.3, 0.865, z]} size={[1.2, 0.05, 0.03]} />
      ))}
      {[-0.9, 0.3].map((x) => (
        <Prim key={x} {...P} shape="cyl" mat="metal" lit={lit("tray")} pos={[x, 0.84, 0]} size={[0.07, 0.52, 0.07]} rot={[Math.PI / 2, 0, 0]} />
      ))}

      {/* load cell: weighing plate on the belt, with the crate on top */}
      <Prim {...P} shape="box" mat="plastic" lit={lit("load-cell")} pos={[-0.35, 0.865, 0]} size={[0.5, 0.02, 0.44]} />
      <Prim {...P} shape="box" mat="metal" lit={lit("load-cell")} pos={[-0.35, 0.852, 0]} size={[0.52, 0.012, 0.46]} />
      {crate ? (
        <group position={[-0.35, 0.875, 0]}>
          <Prim {...P} shape="box" mat="crate" pos={[0, 0.006, 0]} size={[0.36, 0.012, 0.28]} />
          {[-0.134, 0.134].map((z) => (
            <Prim key={z} {...P} shape="box" mat="crate" pos={[0, 0.07, z]} size={[0.36, 0.14, 0.012]} />
          ))}
          {[-0.174, 0.174].map((x) => (
            <Prim key={x} {...P} shape="box" mat="crate" pos={[x, 0.07, 0]} size={[0.012, 0.14, 0.28]} />
          ))}
          <group position={[0, 0.06, 0]}>
            <Produce />
          </group>
        </group>
      ) : null}

      {/* overhead camera: post behind the belt, arm reaching over the plate */}
      <Prim {...P} shape="cyl" mat="metal" lit={lit("camera")} pos={[-0.35, 1.2, -0.33]} size={[0.045, 0.78, 0.045]} />
      <Prim {...P} shape="box" mat="metal" lit={lit("camera")} pos={[-0.35, 1.58, -0.165]} size={[0.045, 0.045, 0.37]} />
      <Prim {...P} shape="box" mat="body" lit={lit("camera")} pos={[-0.35, 1.52, 0]} size={[0.14, 0.08, 0.11]} />
      <Prim {...P} shape="cyl" mat="dark" lit={lit("camera")} pos={[-0.35, 1.465, 0]} size={[0.06, 0.04, 0.06]} />

      {/* refractometer: body with a prism window, mid right */}
      <Prim {...P} shape="box" mat="plastic" lit={lit("refractometer")} pos={[0.65, 0.89, 0.02]} size={[0.24, 0.12, 0.2]} />
      <Prim {...P} shape="cyl" mat="glass" lit={lit("refractometer")} pos={[0.65, 0.96, 0.02]} size={[0.08, 0.03, 0.08]} />
      <Prim {...P} shape="box" mat="metal" lit={lit("refractometer")} pos={[0.65, 0.96, 0.115]} size={[0.06, 0.012, 0.04]} />

      {/* firmness probe: stand, arm, plunger over a small pad */}
      <Prim {...P} shape="cyl" mat="metal" lit={lit("probe")} pos={[0.92, 1.08, 0.3]} size={[0.04, 0.5, 0.04]} />
      <Prim {...P} shape="box" mat="metal" lit={lit("probe")} pos={[0.77, 1.31, 0.3]} size={[0.3, 0.04, 0.04]} />
      <Prim {...P} shape="cyl" mat="dark" lit={lit("probe")} pos={[0.65, 1.19, 0.3]} size={[0.018, 0.22, 0.018]} />
      <Prim {...P} shape="cyl" mat="metal" lit={lit("probe")} pos={[0.65, 0.835, 0.3]} size={[0.14, 0.02, 0.14]} />

      {/* screen: tilted panel on a short stand, back right; bars stand for the readout */}
      <Prim {...P} shape="cyl" mat="metal" lit={lit("screen")} pos={[0.65, 0.93, -0.32]} size={[0.035, 0.2, 0.035]} />
      <group position={[0.65, 1.14, -0.31]} rotation={[-0.25, 0, 0]}>
        <Prim {...P} shape="box" mat="body" lit={lit("screen")} pos={[0, 0, 0]} size={[0.36, 0.22, 0.02]} />
        <Prim {...P} shape="box" mat="screen" lit={lit("screen")} pos={[0, 0, 0.011]} size={[0.33, 0.19, 0.004]} />
        {[0.05, 0.015, -0.02].map((y, i) => (
          <Prim key={y} {...P} shape="box" mat="screenBar" lit={lit("screen")} pos={[-0.05 - i * 0.01, y, 0.014]} size={[0.2 - i * 0.03, 0.014, 0.004]} />
        ))}
        <Prim {...P} shape="box" mat="chalk" lit={lit("screen")} pos={[0.1, -0.045, 0.014]} size={[0.07, 0.04, 0.004]} />
      </group>
    </group>
  );
}
