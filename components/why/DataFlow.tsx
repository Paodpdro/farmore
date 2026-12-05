"use client";

import { useState } from "react";
import { ClipboardList, Handshake, Layers, Package, ScanLine, type LucideIcon } from "lucide-react";

const STEPS: { name: string; Icon: LucideIcon; line: string }[] = [
  { name: "Crop in module", Icon: Package, line: "A batch of surplus goes into the Farmore module." },
  { name: "Sensors + camera measure", Icon: ScanLine, line: "Sensors read weight, firmness and Brix. The camera captures size and condition." },
  { name: "CNN + data assign a grade", Icon: Layers, line: "The image model and the readings give each part of the batch its grade." },
  { name: "Listing created", Icon: ClipboardList, line: "The quality profile becomes a listing a buyer can trust." },
  { name: "Matched to buyer", Icon: Handshake, line: "The network finds the hotel kitchen, caterer, F&B outlet or processor that needs that grade." },
];

const FLOW_STYLE = `
@keyframes flow-x { from { left: 0% } to { left: 100% } }
@keyframes flow-y { from { top: 0% } to { top: 100% } }
.flow-dot-x { animation: flow-x 7s linear infinite; }
.flow-dot-y { animation: flow-y 7s linear infinite; }
@media (prefers-reduced-motion: reduce) { .flow-dot-x, .flow-dot-y { animation: none; opacity: 0; } }
`;

/** Batch to buyer, left to right (top to bottom on phones). A dot carries the data along; hover a step for detail. */
export function DataFlow() {
  const [active, setActive] = useState<number | null>(null);
  const step = active === null ? null : STEPS[active];

  return (
    <div>
      <style>{FLOW_STYLE}</style>
      <div className="relative">
        {/* the line and the travelling dot */}
        <div aria-hidden="true" className="absolute left-[27px] top-7 bottom-7 w-px bg-primary/30 md:left-[calc(100%/10)] md:right-[calc(100%/10)] md:top-[27px] md:bottom-auto md:h-px md:w-auto">
          <span className="flow-dot-y absolute -left-[3px] size-[7px] rounded-full bg-primary md:hidden" />
          <span className="flow-dot-x absolute -top-[3px] hidden size-[7px] -translate-x-1/2 rounded-full bg-primary md:block" />
        </div>

        <ol className="relative grid gap-3 md:grid-cols-5 md:gap-2">
          {STEPS.map((s, i) => {
            const on = active === i;
            return (
              <li key={s.name}>
                <button
                  type="button"
                  aria-pressed={on}
                  onMouseEnter={() => setActive(i)}
                  onMouseLeave={() => setActive(null)}
                  onFocus={() => setActive(i)}
                  onBlur={() => setActive(null)}
                  onClick={() => setActive((a) => (a === i ? null : i))}
                  className="group flex w-full items-center gap-4 rounded-sm text-left md:flex-col md:gap-3 md:text-center"
                >
                  <span
                    className={`relative flex size-14 shrink-0 items-center justify-center rounded-full border bg-bg transition-colors duration-300 ${
                      on ? "border-primary bg-primary text-white" : "border-primary/40 text-primary group-hover:border-primary"
                    }`}
                  >
                    <s.Icon size={22} strokeWidth={1.5} aria-hidden="true" />
                  </span>
                  <span className={`text-lg leading-snug transition-colors ${on ? "text-ink" : "text-ink-secondary"}`}>
                    <span className="mr-1.5 text-sm tabular-nums text-primary">{String(i + 1).padStart(2, "0")}</span>
                    {s.name}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
      <p aria-live="polite" className="mt-6 min-h-14 border-t border-line pt-4 text-lg text-ink">
        {step ? (
          <>
            <span className="font-medium">{step.name}:</span> {step.line}
          </>
        ) : (
          <span className="text-ink-secondary">Hover or tap a step to see what happens there.</span>
        )}
      </p>
    </div>
  );
}
