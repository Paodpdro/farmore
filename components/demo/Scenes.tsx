"use client";

import { HardwarePanel } from "./HardwarePanel";
import { STATION_STAGES, nodeFocus, stationFocus } from "./sceneFocus";
import type { DemoState } from "./state";

type Common = { state: DemoState; mount: boolean; live: boolean };

/** Hero field node in a tomato row. The highlighted part is the one behind the reading on screen. */
export function SensingScene({ state, mount, live }: Common) {
  const f = nodeFocus(state);
  return (
    <div className="relative h-[170px] md:h-[124px] md:shrink-0" data-testid="demo-scene-node-wrap">
      <HardwarePanel
        className="h-full"
        mount={mount}
        live={live}
        device="field-node"
        highlight={f.part}
        label={f.label}
        title="Field node FS-0412 at Oasis Row Farm"
        fallbackText="Field node FS-0412: waiting for readings"
      />
      <p className="fm-meta pointer-events-none absolute left-2 top-2 rounded-sm bg-surface-100 px-2 py-0.5" style={{ color: "var(--ink-secondary)" }}>
        Field node FS-0412 · Oasis Row
      </p>
    </div>
  );
}

/** Grading station with a crate. While a batch is graded the highlight steps through the five measurements. */
export function StationScene({ state, mount, live }: Common) {
  const f = stationFocus(state);
  return (
    <section className="fm-card flex h-full min-h-0 flex-col gap-2" style={{ padding: 12 }} aria-label="Grading station" data-testid="demo-scene-station-wrap">
      <HardwarePanel
        className="h-[200px] md:h-auto md:min-h-[140px] md:flex-1"
        mount={mount}
        live={live}
        device="grading-station"
        highlight={f.part}
        label={f.label}
        title="Grading station with a crate of tomatoes"
        fallbackText={f.label ?? "Station 02: waiting for a batch"}
      />
      <ol className="m-0 flex list-none flex-wrap gap-x-3 gap-y-1 p-0 fm-meta" aria-label="Measurements for the batch on the station">
        {STATION_STAGES.map((s, i) => (
          <li
            key={s.part}
            aria-current={f.batchId && f.step === i ? "step" : undefined}
            style={{ color: f.batchId && f.step >= i ? "var(--ink)" : undefined, fontWeight: f.batchId && f.step === i ? 500 : 400 }}
          >
            {s.name}
          </li>
        ))}
      </ol>
      <p className="fm-caption m-0">{f.batchId ? `Batch ${f.batchId} on the station` : "Idle until the next batch arrives"}</p>
    </section>
  );
}
