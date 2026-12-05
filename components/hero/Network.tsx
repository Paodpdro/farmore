"use client";

import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Line2 } from "three/examples/jsm/lines/Line2.js";
import { LineGeometry } from "three/examples/jsm/lines/LineGeometry.js";
import { LineMaterial } from "three/examples/jsm/lines/LineMaterial.js";
import { useFrame, useThree } from "@react-three/fiber";
import { brand, dark, light } from "@/lib/tokens";
import {
  BUYERS,
  EST_PTS,
  FARM_PTS,
  HERO_IDX,
  HUB,
  ROUTES,
  TOP_Y,
  buyerAppearAt,
  farmAppearAt,
  type RouteDef,
} from "./scene-data";
import { BUYERS_IN, COLLAPSE, FARMS_IN, HUB_IN, PULL, ease, seg } from "./timeline";
import type { SceneClock } from "./clock";

const ROUTE_Y = TOP_Y + 0.05;
const SEGMENTS = 40;

const disc = (r: number) => new THREE.CylinderGeometry(r, r, 0.04, 28);

type Place = (i: number) => { x: number; z: number; k: number; dy?: number };

/** Chalk ring + dot pair as two instanced meshes sharing one placement function. */
function DotLayer({
  count,
  radius,
  ring,
  color,
  y,
  place,
}: {
  count: number;
  radius: number;
  ring: number;
  color: string;
  y: number;
  place: Place;
}) {
  const ringRef = useRef<THREE.InstancedMesh>(null);
  const dotRef = useRef<THREE.InstancedMesh>(null);
  const kit = useMemo(
    () => ({
      ringGeo: disc(ring),
      dotGeo: disc(radius),
      ringMat: new THREE.MeshBasicMaterial({ color: brand.chalk }),
      dotMat: new THREE.MeshBasicMaterial({ color }),
    }),
    [radius, ring, color],
  );
  useEffect(
    () => () => {
      kit.ringGeo.dispose();
      kit.dotGeo.dispose();
      kit.ringMat.dispose();
      kit.dotMat.dispose();
    },
    [kit],
  );
  const dummy = useRef(new THREE.Object3D());

  useFrame(() => {
    const a = ringRef.current;
    const b = dotRef.current;
    if (!a || !b) return;
    const o = dummy.current;
    for (let i = 0; i < count; i++) {
      const p = place(i);
      const k = Math.max(p.k, 0.0001);
      o.position.set(p.x, y + (p.dy ?? 0), p.z);
      o.scale.set(k, k, k);
      o.updateMatrix();
      a.setMatrixAt(i, o.matrix);
      o.position.y += 0.01;
      o.updateMatrix();
      b.setMatrixAt(i, o.matrix);
    }
    a.instanceMatrix.needsUpdate = true;
    b.instanceMatrix.needsUpdate = true;
  });

  return (
    <>
      <instancedMesh ref={ringRef} args={[kit.ringGeo, kit.ringMat, count]} frustumCulled={false} />
      <instancedMesh ref={dotRef} args={[kit.dotGeo, kit.dotMat, count]} frustumCulled={false} />
    </>
  );
}

/** One 2px route line that draws itself from `from` to `to`. */
function Route({ route, clock }: { route: RouteDef; clock: SceneClock }) {
  const size = useThree((s) => s.size);
  const last = useRef(-1);
  const lineRef = useRef<Line2>(null);

  const { line, geo, mat } = useMemo(() => {
    const a = new THREE.Vector3(route.from.x, ROUTE_Y, -route.from.y);
    const b = new THREE.Vector3(route.to.x, ROUTE_Y, -route.to.y);
    const mid = a.clone().add(b).multiplyScalar(0.5);
    mid.y += 0.06 + a.distanceTo(b) * 0.06;
    const pts = new THREE.QuadraticBezierCurve3(a, mid, b).getPoints(SEGMENTS);
    const g = new LineGeometry();
    g.setPositions(pts.flatMap((p) => [p.x, p.y, p.z]));
    const m = new LineMaterial({
      color: new THREE.Color(route.active ? brand.fieldGreen : brand.sproutGreen),
      linewidth: 2,
      worldUnits: false,
    });
    const l = new Line2(g, m);
    l.frustumCulled = false;
    l.visible = false;
    return { line: l, geo: g, mat: m };
  }, [route]);

  useEffect(
    () => () => {
      geo.dispose();
      mat.dispose();
    },
    [geo, mat],
  );

  useLayoutEffect(() => {
    mat.resolution.set(size.width, size.height);
  }, [mat, size.width, size.height]);

  useFrame(() => {
    const p = ease(seg(clock.t, route.start, route.start + route.dur));
    const n = Math.round(p * SEGMENTS);
    const l = lineRef.current;
    if (!l) return;
    l.visible = n > 0;
    if (n !== last.current) {
      last.current = n;
      l.geometry.instanceCount = n;
    }
  });

  return <primitive ref={lineRef} object={line} />;
}

/** Farms, hub, buyers and the routes between them. */
export function Network({ clock }: { clock: SceneClock }) {
  const hubKit = useMemo(
    () => ({
      geo: [disc(0.36), disc(0.28), disc(0.1)],
      mats: [
        new THREE.MeshBasicMaterial({ color: brand.chalk }),
        new THREE.MeshBasicMaterial({ color: brand.fieldGreen }),
        new THREE.MeshBasicMaterial({ color: brand.chalk }),
      ],
    }),
    [],
  );
  useEffect(
    () => () => {
      hubKit.geo.forEach((g) => g.dispose());
      hubKit.mats.forEach((m) => m.dispose());
    },
    [hubKit],
  );
  const hubGroup = useRef<THREE.Group>(null);

  useFrame(() => {
    const g = hubGroup.current;
    if (!g) return;
    const k = ease(seg(clock.t, HUB_IN[0], HUB_IN[1]));
    g.visible = k > 0.002;
    g.scale.setScalar(Math.max(k, 0.001));
  });

  const farmPlace: Place = (i) => {
    const t = clock.t;
    const p = FARM_PTS[i];
    let k: number;
    if (i === HERO_IDX) {
      const pull = ease(seg(t, PULL[0], PULL[1]));
      k = 1.35 * ease(seg(pull, COLLAPSE[0] + 0.25, COLLAPSE[1] + 0.1));
    } else {
      const s = farmAppearAt(i);
      k = ease(seg(t, s, s + FARMS_IN.dur));
    }
    return { x: p.x, z: -p.y, k };
  };

  const buyerPlace: Place = (i) => {
    const s = buyerAppearAt(i);
    return { x: EST_PTS[i].x, z: -EST_PTS[i].y, k: ease(seg(clock.t, s, s + BUYERS_IN.dur)) };
  };

  const amberPlace: Place = (i) => {
    const t = clock.t;
    const b = BUYERS[i];
    const s = buyerAppearAt(i) + 0.1;
    let k = b.hasShortage ? ease(seg(t, s, s + BUYERS_IN.dur)) : 0;
    if (b.amberOffAt !== null) k *= 1 - ease(seg(t, b.amberOffAt, b.amberOffAt + 0.5));
    return { x: EST_PTS[i].x + 0.16, z: -EST_PTS[i].y - 0.14, k, dy: 0.05 };
  };

  return (
    <>
      {/* hub: field-green disc with a chalk centre */}
      <group ref={hubGroup} position={[HUB.x, TOP_Y + 0.04, -HUB.y]} visible={false}>
        {hubKit.geo.map((g, i) => (
          <mesh key={i} geometry={g} material={hubKit.mats[i]} position-y={i * 0.012} />
        ))}
      </group>

      {ROUTES.filter((r) => !r.active).map((r) => (
        <Route key={r.id} route={r} clock={clock} />
      ))}
      {ROUTES.filter((r) => r.active).map((r) => (
        <Route key={r.id} route={r} clock={clock} />
      ))}

      <DotLayer count={FARM_PTS.length} radius={0.14} ring={0.19} color={brand.fieldGreen} y={TOP_Y + 0.05} place={farmPlace} />
      <DotLayer count={EST_PTS.length} radius={0.085} ring={0.12} color={light.ink} y={TOP_Y + 0.05} place={buyerPlace} />
      <DotLayer count={EST_PTS.length} radius={0.06} ring={0.09} color={dark.warning} y={TOP_Y + 0.06} place={amberPlace} />
    </>
  );
}
