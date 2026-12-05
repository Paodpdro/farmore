"use client";

import type { ReactNode } from "react";

/**
 * Clean line drawings of the two devices: the fallback when WebGL is missing, the
 * placeholder while the 3D loads, and the small visual on each collapsed phase card.
 * Same part ids as HARDWARE_PARTS, so the part list drives them the same way.
 */

type Drawing = {
  highlight?: string | null;
  /** Hover or focus on a drawn part. Omit for decorative drawings. */
  onPart?: (id: string | null) => void;
  className?: string;
};

const T = "stroke 150ms cubic-bezier(0.22,1,0.36,1), fill 150ms cubic-bezier(0.22,1,0.36,1)";

function Part({ id, d, children }: { id: string; d: Drawing; children: (lit: boolean) => ReactNode }) {
  const lit = d.highlight === id;
  return (
    <g
      data-part={id}
      onMouseEnter={d.onPart ? () => d.onPart?.(id) : undefined}
      onMouseLeave={d.onPart ? () => d.onPart?.(null) : undefined}
      style={{ stroke: lit ? "var(--brand-text)" : "var(--ink-secondary)", fill: lit ? "var(--brand-tint)" : "var(--surface-100)", transition: T }}
      strokeWidth={lit ? 2 : 1.5}
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      {children(lit)}
    </g>
  );
}

const ground = { stroke: "var(--line-strong)", strokeWidth: 1.5, fill: "none" } as const;

export function FieldNodeDrawing({ highlight = null, onPart, className = "" }: Drawing) {
  const d = { highlight, onPart };
  return (
    <svg viewBox="0 0 240 300" aria-hidden="true" className={className}>
      <path d="M20 232 H220" {...ground} />
      <path d="M44 244 H196 M72 256 H168" {...ground} strokeDasharray="2 6" />
      <Part id="spike" d={d}>
        {() => (
          <>
            <path d="M115 232 V150 H125 V232 L120 276 Z" />
          </>
        )}
      </Part>
      <Part id="enclosure" d={d}>
        {() => <rect x={82} y={72} width={76} height={92} rx={6} />}
      </Part>
      <Part id="vent" d={d}>
        {() => (
          <>
            <rect x={96} y={110} width={48} height={40} rx={3} />
            <path d="M102 120 H138 M102 128 H138 M102 136 H138 M102 144 H138" fill="none" />
          </>
        )}
      </Part>
      <Part id="solar" d={d}>
        {() => (
          <>
            <path d="M70 66 L170 66 L158 34 L82 34 Z" />
            <path d="M120 34 V66 M76 50 H164" fill="none" />
          </>
        )}
      </Part>
      <Part id="antenna" d={d}>
        {() => (
          <>
            <path d="M152 72 L166 12" fill="none" strokeWidth={4} />
            <circle cx={150} cy={88} r={5} />
          </>
        )}
      </Part>
      <Part id="led" d={d}>
        {() => <circle cx={100} cy={92} r={5} />}
      </Part>
    </svg>
  );
}

export function GradingStationDrawing({ highlight = null, onPart, className = "" }: Drawing) {
  const d = { highlight, onPart };
  return (
    <svg viewBox="0 0 400 270" aria-hidden="true" className={className}>
      <path d="M10 252 H390" {...ground} />
      {/* crate of produce on the belt, not a part */}
      <g style={{ stroke: "var(--line-strong)", fill: "var(--surface-200)" }} strokeWidth={1.5} strokeLinejoin="round">
        <rect x={52} y={158} width={64} height={30} rx={3} />
        <circle cx={70} cy={150} r={10} />
        <circle cx={92} cy={148} r={10} />
        <circle cx={108} cy={152} r={8} />
      </g>
      <Part id="tray" d={d}>
        {() => (
          <>
            <rect x={24} y={188} width={272} height={14} rx={7} />
            <circle cx={38} cy={195} r={3} />
            <circle cx={282} cy={195} r={3} />
            <path d="M60 202 V250 M260 202 V250" fill="none" />
          </>
        )}
      </Part>
      <Part id="load-cell" d={d}>
        {() => (
          <>
            <rect x={140} y={206} width={56} height={26} rx={3} />
            <path d="M152 232 V244 H184 V232" fill="none" />
          </>
        )}
      </Part>
      {/* gantry */}
      <g style={{ stroke: "var(--ink-secondary)", fill: "none" }} strokeWidth={1.5} strokeLinecap="round">
        <path d="M60 188 V74 H280 V188" />
      </g>
      <Part id="camera" d={d}>
        {() => (
          <>
            <rect x={90} y={80} width={44} height={30} rx={4} />
            <circle cx={112} cy={96} r={7} />
          </>
        )}
      </Part>
      <Part id="refractometer" d={d}>
        {() => (
          <>
            <rect x={170} y={80} width={36} height={32} rx={4} />
            <path d="M188 112 V148 L184 156 H192 Z" />
          </>
        )}
      </Part>
      <Part id="probe" d={d}>
        {() => (
          <>
            <rect x={232} y={80} width={28} height={24} rx={4} />
            <path d="M246 104 V176 L246 184" fill="none" strokeWidth={3} />
          </>
        )}
      </Part>
      <Part id="screen" d={d}>
        {() => (
          <>
            <rect x={314} y={104} width={72} height={52} rx={5} />
            <path d="M350 156 V250 M332 250 H368" fill="none" />
            <path d="M324 118 H360 M324 130 H376 M324 142 H350" fill="none" />
          </>
        )}
      </Part>
    </svg>
  );
}
