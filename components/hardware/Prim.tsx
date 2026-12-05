import type { HardwareKit, MatKey } from "./kit";

type V3 = [number, number, number];

/** One mesh of a hardware model: a unit primitive from the shared kit, scaled and placed. */
export function Prim({
  kit,
  shape,
  mat,
  lit = false,
  pos,
  size,
  rot,
}: {
  kit: HardwareKit;
  shape: keyof HardwareKit["geo"];
  mat: MatKey;
  /** True when this mesh belongs to the highlighted part: it takes the highlight material. */
  lit?: boolean;
  pos: V3;
  /** Final dimensions (the unit primitive is scaled to these). */
  size: V3;
  rot?: V3;
}) {
  return (
    <mesh
      geometry={kit.geo[shape]}
      material={lit ? kit.mat.highlight : kit.mat[mat]}
      position={pos}
      scale={size}
      rotation={rot}
    />
  );
}
