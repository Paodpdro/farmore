"use client";

import { useState } from "react";

/**
 * Labelled diagram of the field unit. Hover, focus or tap a part (in the drawing or the list)
 * to highlight it and read what it does. Hardware not yet decided stays as a visible [confirm: …].
 */

type PartId = "solar" | "antenna" | "enclosure" | "mcu" | "battery" | "air" | "moisture" | "soiltemp" | "other";

const PARTS: { id: PartId; name: string; confirm?: string; line: string }[] = [
  { id: "moisture", name: "Soil moisture sensor", line: "Measures how much water is in the root zone." },
  { id: "soiltemp", name: "Soil temperature sensor", line: "Tracks the temperature around the roots." },
  { id: "air", name: "Air temperature & humidity", line: "Reads the air around the crop, inside a shaded, vented shield." },
  { id: "other", name: "Other sensors", confirm: "light / EC / NPK", line: "Extra readings, if the final design includes them." },
  { id: "mcu", name: "Microcontroller", confirm: "e.g. ESP32", line: "Reads each sensor on a schedule and sends the data on." },
  { id: "solar", name: "Power", confirm: "solar panel + battery", line: "Keeps the unit running in the field, away from mains power." },
  { id: "antenna", name: "Connectivity", confirm: "Wi-Fi / LoRa / 4G", line: "Sends the readings from the field to the network." },
  { id: "enclosure", name: "Weatherproof enclosure", line: "Protects the electronics from heat, dust and irrigation water." },
];

/** Which drawn shapes belong to which list entry (the battery is drawn as part of "Power"). */
const GROUP: Record<PartId, PartId> = {
  solar: "solar",
  battery: "solar",
  antenna: "antenna",
  enclosure: "enclosure",
  mcu: "mcu",
  air: "air",
  moisture: "moisture",
  soiltemp: "soiltemp",
  other: "other",
};

export function DeviceDiagram() {
  const [active, setActive] = useState<PartId | null>(null);
  const on = (id: PartId) => active !== null && GROUP[id] === active;
  const part = PARTS.find((p) => p.id === active) ?? null;

  /** Props for one drawn part: highlight state + pointer/keyboard handlers. */
  const hit = (id: PartId) => ({
    className: `cursor-pointer transition-[stroke,fill,opacity] duration-300 ${
      active === null ? "" : on(id) ? "[&_*]:stroke-primary" : "opacity-35"
    }`,
    onMouseEnter: () => setActive(GROUP[id]),
    onMouseLeave: () => setActive(null),
    onClick: () => setActive((a) => (a === GROUP[id] ? null : GROUP[id])),
  });
  const fillOn = (id: PartId) => (on(id) ? "fill-primary-tint" : "fill-white");

  return (
    <div className="grid items-center gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <svg
        viewBox="0 0 360 420"
        className="mx-auto h-auto w-full max-w-[360px] stroke-ink [&_*]:[vector-effect:non-scaling-stroke]"
        fill="none"
        strokeWidth={1.25}
        strokeLinecap="round"
        strokeLinejoin="round"
        role="img"
        aria-label="Diagram of the Farmore field unit: a pole with a solar panel and antenna on top, a weatherproof box holding the microcontroller and battery, an air sensor on an arm, and soil probes below the ground."
      >
        {/* ground */}
        <path d="M20 300H340" className="stroke-ink-muted" strokeDasharray="2 5" />
        <text x="24" y="292" className="fill-ink-muted stroke-none text-[10px] uppercase tracking-[0.14em]">
          Ground
        </text>
        {/* pole */}
        <path d="M180 80V300" className="stroke-ink-muted" />

        {/* solar panel */}
        <g {...hit("solar")}>
          <path d="M120 70L240 50L252 78L132 98Z" className={fillOn("solar")} />
          <path d="M156 64L168 92M196 57L208 85M126 84L246 64" />
          <path d="M180 92V80" />
        </g>

        {/* antenna */}
        <g {...hit("antenna")}>
          <path d="M252 50V14" />
          <circle cx="252" cy="12" r="3" className={fillOn("antenna")} />
          <path d="M244 52H260" />
        </g>

        {/* enclosure, exploded: lid lifted off, board and battery drawn beside the box */}
        <g {...hit("enclosure")}>
          <rect x="150" y="130" width="60" height="78" rx="3" className={fillOn("enclosure")} />
          <path d="M146 118H214" />
          <path d="M150 118V114H210V118" />
          <path d="M160 208V216M200 208V216" />
        </g>
        <g {...hit("mcu")}>
          <rect x="60" y="132" width="62" height="40" rx="2" className={fillOn("mcu")} />
          <rect x="80" y="144" width="20" height="16" rx="1" />
          <path d="M66 140H74M66 148H74M66 156H74M106 140H116M106 148H116M106 164H116" />
          <path d="M122 152H150" className="stroke-ink-muted" strokeDasharray="2 3" />
        </g>
        <g {...hit("battery")}>
          <rect x="66" y="184" width="50" height="22" rx="2" className={fillOn("battery")} />
          <path d="M116 191V199" strokeWidth={2.5} />
          <path d="M84 195H98M91 188V202" />
          <path d="M116 195H150" className="stroke-ink-muted" strokeDasharray="2 3" />
        </g>

        {/* air temperature & humidity: vented radiation shield on an arm */}
        <g {...hit("air")}>
          <path d="M180 236H262" />
          {[0, 1, 2, 3].map((i) => (
            <path key={i} d={`M248 ${222 + i * 9}Q262 ${216 + i * 9} 276 ${222 + i * 9}`} />
          ))}
          <rect x="256" y="223" width="12" height="28" rx="1" className={fillOn("air")} />
        </g>

        {/* soil probes */}
        <g {...hit("moisture")}>
          <path d="M150 300V372M160 300V372" />
          <rect x="146" y="290" width="18" height="10" rx="1" className={fillOn("moisture")} />
        </g>
        <g {...hit("soiltemp")}>
          <path d="M205 300V352" />
          <rect x="199" y="290" width="12" height="10" rx="1" className={fillOn("soiltemp")} />
          <circle cx="205" cy="356" r="4" className={fillOn("soiltemp")} />
        </g>
        <g {...hit("other")}>
          <rect x="236" y="306" width="44" height="30" rx="2" strokeDasharray="4 3" className={fillOn("other")} />
          <text x="258" y="325" textAnchor="middle" className="fill-ink-muted stroke-none text-[11px]">
            ?
          </text>
        </g>
        {/* cables from probes to the box */}
        <path d="M155 290V230Q155 222 162 216M205 290V232Q205 222 198 216" className="stroke-line" />
      </svg>

      <div>
        <ul className="space-y-1">
          {PARTS.map((p) => {
            const sel = active === p.id;
            return (
              <li key={p.id}>
                <button
                  type="button"
                  aria-pressed={sel}
                  onMouseEnter={() => setActive(p.id)}
                  onMouseLeave={() => setActive(null)}
                  onFocus={() => setActive(p.id)}
                  onBlur={() => setActive(null)}
                  onClick={() => setActive((a) => (a === p.id ? null : p.id))}
                  className={`flex min-h-11 w-full items-baseline gap-2 rounded-sm border-l-2 px-3 py-1.5 text-left text-lg transition-colors ${
                    sel ? "border-primary bg-white text-ink" : "border-transparent text-ink-muted hover:text-ink"
                  }`}
                >
                  <span>{p.name}</span>
                  {p.confirm ? <span className="text-base italic text-ink-muted">[confirm: {p.confirm}]</span> : null}
                </button>
              </li>
            );
          })}
        </ul>
        <p aria-live="polite" className="mt-4 min-h-14 border-t border-line pt-4 text-lg text-ink">
          {part ? part.line : <span className="text-ink-muted">Hover or tap a part to see what it does.</span>}
        </p>
      </div>
    </div>
  );
}
