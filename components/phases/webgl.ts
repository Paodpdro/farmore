import { useSyncExternalStore } from "react";

let cache: boolean | null = null;

function detect(): boolean {
  if (cache !== null) return cache;
  try {
    const c = document.createElement("canvas");
    const gl = c.getContext("webgl2") || c.getContext("webgl");
    cache = !!gl;
    (gl as WebGLRenderingContext | null)?.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    cache = false;
  }
  return cache;
}

const subscribe = () => () => {};
const server = () => null;

/** WebGL support, detected once on the client. null during SSR. */
export function useWebGL(): boolean | null {
  return useSyncExternalStore(subscribe, detect, server);
}
