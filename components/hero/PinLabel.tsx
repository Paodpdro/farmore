"use client";

import type { CSSProperties, Ref } from "react";
import { cropLabel, farmSensorStatus, forecastByFarm, type Farm } from "@/lib/mock-data";
import type { LabelPlace } from "./scene-data";

const STATUS = { online: "Sensor online", syncing: "Sensor syncing", offline: "Sensor offline" } as const;
const STATUS_DOT = { online: "bg-flow", syncing: "bg-surplus", offline: "bg-shortage" } as const;

const kg = (n: number) => n.toLocaleString("en-US");

/** Shift the label box so its leader line starts at the pin (the anchor point). */
const OFFSET = {
  right: (dy: number) => `translate(6px, calc(-50% + ${dy}px))`,
  left: (dy: number) => `translate(calc(-100% - 6px), calc(-50% + ${dy}px))`,
  top: (dy: number) => `translate(-50%, calc(-100% - 6px + ${dy}px))`,
} as const;

/**
 * Floating label for one farm pin. It is a real button, so pins work with a
 * keyboard and a tap. Hover or focus expands it; click opens the farm card.
 * The 3D scene moves the outer element each frame (via `anchorRef`); without
 * WebGL it is placed with `style` instead.
 */
export function PinLabel({
  farm,
  hero,
  place,
  selected,
  interactive,
  onSelect,
  anchorRef,
  style,
}: {
  farm: Farm;
  hero: boolean;
  place: LabelPlace;
  selected: boolean;
  interactive: boolean;
  onSelect: (id: string) => void;
  anchorRef?: Ref<HTMLDivElement>;
  style?: CSSProperties;
}) {
  const f = forecastByFarm(farm.id);
  const status = farmSensorStatus(farm.id);
  const crop = cropLabel[farm.crop].plural;

  return (
    <div
      ref={anchorRef}
      className={`absolute left-0 top-0 ${selected ? "z-30" : "z-10 hover:z-30 focus-within:z-30"}`}
      style={style ?? { visibility: "hidden", opacity: 0 }}
    >
      <div
        className={`flex items-center ${place.side === "top" ? "flex-col-reverse" : place.side === "left" ? "flex-row-reverse" : ""}`}
        style={{ transform: OFFSET[place.side](place.dy) }}
      >
        {/* leader line; the scene sets --lead so labels can line up in a column beside the coast */}
        <span
          aria-hidden="true"
          className={`shrink-0 bg-primary/60 ${place.side === "top" ? "h-3 w-px" : "h-px"}`}
          style={place.side === "top" ? undefined : { width: "var(--lead, 12px)" }}
        />
        <button
          type="button"
          tabIndex={interactive ? 0 : -1}
          aria-pressed={selected}
          aria-label={`${farm.name}, ${farm.area}: ${crop}, ${kg(f.predictedKg)} kg available, harvest in ${f.harvestInDays} days, ${STATUS[status].toLowerCase()}. Open farm card.`}
          onClick={() => onSelect(farm.id)}
          className={`group block whitespace-nowrap rounded-sm border text-left font-sans shadow-sm transition-[background-color,border-color,box-shadow] duration-300 ${
            interactive ? "pointer-events-auto cursor-pointer" : "pointer-events-none"
          } ${
            selected
              ? "border-primary bg-white shadow-md"
              : hero
                ? "border-primary/50 bg-white/95 hover:border-primary hover:shadow-md"
                : "border-line bg-white/90 hover:border-primary/50 hover:shadow-md"
          }`}
        >
          <span className="flex items-center gap-1.5 px-2 py-1 text-xs leading-tight text-ink sm:px-2.5 sm:py-1.5 sm:text-[13px]">
            <span className="font-medium capitalize">{crop}</span>
            <span aria-hidden="true" className="text-ink-muted">·</span>
            <span className="tabular-nums">
              {kg(f.predictedKg)} kg
            </span>
            {hero ? (
              <span className="ml-1 rounded-sm bg-primary px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-on-ink">
                Start
              </span>
            ) : null}
          </span>
          <span
            className={`grid overflow-hidden transition-[grid-template-rows] duration-300 ${
              selected ? "grid-rows-[1fr]" : "grid-rows-[0fr] group-hover:grid-rows-[1fr] group-focus-visible:grid-rows-[1fr]"
            }`}
          >
            {/* collapsed, the details take the compact row's width instead of widening it */}
            <span className={`min-h-0 ${selected ? "" : "w-0 min-w-full group-hover:w-auto group-focus-visible:w-auto"}`}>
              <span className="block border-t border-line px-2.5 pb-2 pt-1.5 text-xs leading-relaxed text-ink-muted">
                <span className="block font-display text-sm text-ink">{farm.name}</span>
                <span className="block">{kg(f.predictedKg)} kg available</span>
                <span className="block">{farm.area} · harvest in {f.harvestInDays} days</span>
                {f.surplusKg > 0 ? (
                  <span className="block font-medium text-ink">{kg(f.surplusKg)} kg surplus</span>
                ) : null}
                <span className="mt-0.5 flex items-center gap-1.5">
                  <span aria-hidden="true" className={`size-1.5 rounded-full ${STATUS_DOT[status]}`} />
                  {STATUS[status]}
                </span>
              </span>
            </span>
          </span>
        </button>
      </div>
    </div>
  );
}
