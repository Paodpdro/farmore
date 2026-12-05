"use client";

import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { FieldNode } from "@/components/hardware";
import { brand, light, scene } from "@/lib/tokens";
import { GH, GH_SCALE, HERO_PT, NODE_LOCAL, NODE_SCALE, ROW_X, TOP_Y } from "./scene-data";
import { COLLAPSE, NODE_IN, PULL, ease, seg } from "./timeline";
import type { SceneClock } from "./clock";

const PLANT_Z: number[] = [];
for (let z = -GH.halfL + 0.7; z <= GH.halfL - 0.6; z += 0.6) PLANT_Z.push(z);
const PLANTS = ROW_X.flatMap((x) => PLANT_Z.map((z, i) => ({ x: x + (i % 2 ? 0.06 : -0.06), z })));
/** Three tomatoes per plant, at fixed offsets around the plant. */
const FRUIT: [number, number, number][] = [
  [0.3, 0.55, 0.12],
  [-0.28, 0.85, -0.14],
  [0.1, 1.05, 0.28],
];

const TOMATO = new THREE.Color(light.danger).lerp(new THREE.Color(scene.land), 0.12);

/** Greenhouse tunnel with tomato rows and three field nodes. Local units are metres. */
export function Farm({ clock }: { clock: SceneClock }) {
  const root = useRef<THREE.Group>(null);
  const nodes = useRef<(THREE.Group | null)[]>([]);
  const leaves = useRef<THREE.InstancedMesh>(null);
  const fruit = useRef<THREE.InstancedMesh>(null);

  const kit = useMemo(() => {
    const geo = {
      box: new THREE.BoxGeometry(1, 1, 1),
      hoop: new THREE.TorusGeometry(GH.halfW, 0.05, 4, 20, Math.PI),
      sphere: new THREE.SphereGeometry(0.5, 8, 6),
    };
    const lam = (c: string) => new THREE.MeshLambertMaterial({ color: c });
    const mat = {
      frame: lam(scene.metal),
      soil: lam(scene.soil),
      bed: lam(scene.soilDark),
      leaf: lam(brand.leafGreen),
      fruit: lam("#ffffff"),
    };
    return { geo, mat };
  }, []);

  useEffect(
    () => () => {
      Object.values(kit.geo).forEach((g) => g.dispose());
      Object.values(kit.mat).forEach((m) => m.dispose());
    },
    [kit],
  );

  useLayoutEffect(() => {
    const o = new THREE.Object3D();
    PLANTS.forEach((p, i) => {
      o.position.set(p.x, 0.78, p.z);
      o.scale.set(0.62, 1.2, 0.62);
      o.rotation.set(0, i * 1.7, 0);
      o.updateMatrix();
      leaves.current?.setMatrixAt(i, o.matrix);
      FRUIT.forEach((f, j) => {
        const sgn = (i + j) % 2 ? 1 : -1;
        o.position.set(p.x + f[0] * sgn, f[1], p.z + f[2]);
        o.scale.setScalar(0.17);
        o.rotation.set(0, 0, 0);
        o.updateMatrix();
        fruit.current?.setMatrixAt(i * FRUIT.length + j, o.matrix);
        fruit.current?.setColorAt(i * FRUIT.length + j, TOMATO);
      });
    });
    [leaves.current, fruit.current].forEach((m) => {
      if (!m) return;
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    });
  }, []);

  useFrame(() => {
    const t = clock.t;
    const g = root.current;
    if (!g) return;
    const pull = ease(seg(t, PULL[0], PULL[1]));
    const sc = 1 - ease(seg(pull, COLLAPSE[0], COLLAPSE[1]));
    g.visible = sc > 0.004;
    g.scale.setScalar(GH_SCALE * Math.max(sc, 0.001));
    nodes.current.forEach((n, i) => {
      if (!n) return;
      const k = ease(seg(t, NODE_IN.start + i * NODE_IN.step, NODE_IN.start + i * NODE_IN.step + NODE_IN.dur));
      n.scale.setScalar(Math.max(k, 0.001) * NODE_SCALE);
      n.visible = k > 0.002;
    });
  });

  const { geo, mat } = kit;
  const hoopZ = [-4.5, -3, -1.5, 0, 1.5, 3, 4.5];
  const L = GH.halfL * 2;

  return (
    <group ref={root} position={[HERO_PT.x, TOP_Y, -HERO_PT.y]} scale={GH_SCALE}>
      {/* ground and raised beds */}
      <mesh geometry={geo.box} material={mat.soil} position={[0, 0.03, 0]} scale={[GH.halfW * 2 + 0.8, 0.06, L + 1]} />
      {ROW_X.map((x) => (
        <mesh key={x} geometry={geo.box} material={mat.bed} position={[x, 0.13, 0]} scale={[1, 0.14, L - 0.4]} />
      ))}

      {/* tunnel frame: hoops, ridge, purlins, base rails */}
      {hoopZ.map((z) => (
        <mesh key={z} geometry={geo.hoop} material={mat.frame} position={[0, 0.06, z]} scale={[1, GH.h / GH.halfW, 1]} />
      ))}
      <mesh geometry={geo.box} material={mat.frame} position={[0, GH.h + 0.06, 0]} scale={[0.08, 0.08, L]} />
      {[-2.2, 2.2].map((x) => (
        <mesh key={x} geometry={geo.box} material={mat.frame} position={[x, 0.06 + (GH.h / GH.halfW) * Math.sqrt(GH.halfW ** 2 - x ** 2), 0]} scale={[0.05, 0.05, L]} />
      ))}
      {[-GH.halfW, GH.halfW].map((x) => (
        <mesh key={x} geometry={geo.box} material={mat.frame} position={[x, 0.1, 0]} scale={[0.08, 0.08, L]} />
      ))}

      {/* tomato rows */}
      <instancedMesh ref={leaves} args={[geo.sphere, mat.leaf, PLANTS.length]} frustumCulled={false} />
      <instancedMesh ref={fruit} args={[geo.sphere, mat.fruit, PLANTS.length * FRUIT.length]} frustumCulled={false} />

      {/* field nodes */}
      {NODE_LOCAL.map(([x, z], i) => (
        <group
          key={i}
          ref={(n) => {
            nodes.current[i] = n;
          }}
          position={[x, 0.3, z]}
          visible={false}
        >
          <FieldNode />
        </group>
      ))}
    </group>
  );
}
