"use client";

import dynamic from "next/dynamic";
import { Component, useState, useSyncExternalStore, type ReactNode } from "react";
import type { SceneProps } from "./HardwareScene";

const HardwareScene = dynamic(() => import("./HardwareScene"), { ssr: false });

let webglCache: boolean | null = null;
function detectWebGL(): boolean {
  if (webglCache !== null) return webglCache;
  try {
    const c = document.createElement("canvas");
    const gl = c.getContext("webgl2") || c.getContext("webgl");
    webglCache = !!gl;
    (gl as WebGLRenderingContext | null)?.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    webglCache = false;
  }
  return webglCache;
}
const subscribe = () => () => {};
const getServer = () => null;

class Boundary extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/**
 * The 3D model of the device in play. Mounts only once the demo has been on screen,
 * and falls back to text when WebGL is missing or the canvas throws.
 */
export function HardwarePanel({
  mount,
  title,
  fallbackText,
  className = "",
  ...scene
}: SceneProps & { mount: boolean; title: string; fallbackText: string; className?: string }) {
  const webgl = useSyncExternalStore(subscribe, detectWebGL, getServer);
  const [failed, setFailed] = useState(false);
  const show = webgl === true && mount && !failed;
  return (
    <div className={`relative min-h-0 overflow-hidden rounded-md bg-surface-200 ${className}`} data-testid={`demo-scene-${scene.device}`}>
      {show ? (
        <div className="absolute inset-0" role="img" aria-label={title}>
          <Boundary onError={() => setFailed(true)}>
            <HardwareScene {...scene} />
          </Boundary>
        </div>
      ) : (
        <div className="flex h-full min-h-[96px] flex-col items-center justify-center gap-1 p-3 text-center">
          <p className="m-0 text-sm font-medium text-ink">{title}</p>
          <p className="fm-meta">{scene.label ?? fallbackText}</p>
          {webgl === false || failed ? <p className="fm-caption">3D view needs WebGL</p> : null}
        </div>
      )}
    </div>
  );
}
