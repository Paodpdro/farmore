"use client";

import { useState } from "react";
import type { HardwarePart } from "@/components/hardware";

/** Hover or focus previews a part, click pins it. The highlight is what the viewer shows. */
export function useHighlight() {
  const [hover, setHover] = useState<string | null>(null);
  const [pinned, setPinned] = useState<string | null>(null);
  return {
    highlight: hover ?? pinned,
    setHover,
    pinned,
    togglePin: (id: string) => setPinned((p) => (p === id ? null : id)),
  };
}

type Props = {
  parts: readonly HardwarePart[];
  highlight: string | null;
  pinned: string | null;
  onHover: (id: string | null) => void;
  onToggle: (id: string) => void;
  name: string;
};

export function PartsList({ parts, highlight, pinned, onHover, onToggle, name }: Props) {
  const active = parts.find((p) => p.id === highlight) ?? null;
  return (
    <div className="flex h-full flex-col gap-4">
      <ul aria-label={name} className="grid gap-1">
        {parts.map((p) => {
          const lit = p.id === highlight;
          return (
            <li key={p.id}>
              <button
                type="button"
                aria-pressed={p.id === pinned}
                data-testid={`part-${p.id}`}
                onMouseEnter={() => onHover(p.id)}
                onMouseLeave={() => onHover(null)}
                onFocus={() => onHover(p.id)}
                onBlur={() => onHover(null)}
                onClick={() => onToggle(p.id)}
                className={`flex min-h-10 w-full cursor-pointer items-center justify-between gap-3 rounded-md border px-3 py-2 text-left transition-[background-color,border-color] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus ${
                  lit ? "border-line-strong bg-brand-tint" : "border-transparent hover:bg-surface-200"
                }`}
              >
                <span className={`text-[15px] leading-5 ${lit ? "font-medium text-brand-text" : "text-ink"}`}>{p.name}</span>
                {p.unit ? <span className="fm-meta shrink-0">{p.unit}</span> : null}
                <span className="sr-only">
                  {p.measures ? `Measures ${p.measures}. ` : ""}
                  {p.sentence}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <div className="mt-auto min-h-[88px] rounded-sm bg-surface-200 p-3" data-testid="part-readout">
        {active ? (
          <>
            <p className="text-sm font-medium leading-5 text-ink">{active.measures ?? "No measurement"}</p>
            {active.unit ? <p className="fm-readout mt-0.5">{active.unit}</p> : null}
            <p className="fm-caption mt-1">{active.sentence}</p>
          </>
        ) : (
          <p className="fm-caption">Point at a part to see what it does</p>
        )}
      </div>
    </div>
  );
}
