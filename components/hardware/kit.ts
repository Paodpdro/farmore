import { useEffect, useState } from "react";
import * as THREE from "three";
import { brand, dark, light, scene } from "@/lib/tokens";

/**
 * Shared geometries and materials for the hardware models. Unit-sized primitives are
 * scaled per mesh, so every FieldNode / GradingStation on screen reuses the same GPU
 * buffers. Matte Lambert only: no textures, no emissive, no glow.
 */

export type MatKey =
  | "metal"
  | "plastic"
  | "body"
  | "dark"
  | "panel"
  | "glass"
  | "led"
  | "chalk"
  | "crate"
  | "tomato"
  | "screen"
  | "screenBar"
  | "highlight";

const lambert = (color: string) => new THREE.MeshLambertMaterial({ color });

/** Muted tomato red: the danger red pulled toward the land tone. */
const TOMATO = new THREE.Color(light.danger).lerp(new THREE.Color(scene.land), 0.12).getStyle();

function create() {
  const geo = {
    box: new THREE.BoxGeometry(1, 1, 1),
    cyl: new THREE.CylinderGeometry(0.5, 0.5, 1, 12),
    cone: new THREE.ConeGeometry(0.5, 1, 10),
    sphere: new THREE.SphereGeometry(0.5, 12, 8),
  };
  const mat: Record<MatKey, THREE.MeshLambertMaterial> = {
    metal: lambert(scene.metal),
    plastic: lambert(scene.plastic),
    body: lambert(light.inkSecondary),
    dark: lambert(light.ink),
    panel: lambert(brand.soil),
    glass: lambert(scene.greenhouse),
    led: lambert(brand.fieldGreen),
    chalk: lambert(brand.chalk),
    crate: lambert(scene.soil),
    tomato: lambert(TOMATO),
    screen: lambert(dark.surface200),
    screenBar: lambert(dark.inkSecondary),
    highlight: lambert(brand.sproutGreen),
  };
  return { geo, mat };
}

export type HardwareKit = ReturnType<typeof create>;

let kit: HardwareKit | null = null;
let users = 0;

function getKit(): HardwareKit {
  if (!kit) kit = create();
  return kit;
}

/**
 * Returns the shared kit and frees it when the last model unmounts. A disposed kit
 * that is used again simply re-uploads, so StrictMode double effects are harmless.
 */
export function useHardwareKit(): HardwareKit {
  const [k] = useState(getKit);
  useEffect(() => {
    users += 1;
    return () => {
      users -= 1;
      if (users === 0 && kit) {
        Object.values(kit.geo).forEach((g) => g.dispose());
        Object.values(kit.mat).forEach((m) => m.dispose());
      }
    };
  }, []);
  return k;
}
