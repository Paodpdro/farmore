import type { FieldNodePart, GradingStationPart } from "@/components/hardware";
import { demoBatchById, demoGradeLabel } from "@/lib/mock-data";
import { fmt } from "./sim";
import { gradingStep, type BatchState, type DemoState } from "./state";

/** Which part of the hero field node produced the reading on screen, and its mono label. */
export function nodeFocus(state: DemoState): { part: FieldNodePart | null; label: string | null } {
  const last = state.readings.find((r) => r.nodeIndex === 0);
  if (!last) return { part: null, label: null };
  const v = last.values;
  const ethylenePending = state.alerts.some((a) => a.id === "al-ethylene" && !a.done);
  const seq: { part: FieldNodePart; label: string }[] = [
    { part: "vent", label: `C2H4 ${fmt(v.ethylene, 2)} ppm` },
    { part: "enclosure", label: `${fmt(v.temp, 1)} °C · ${fmt(v.humidity)} % RH` },
    { part: "spike", label: `Soil ${fmt(v.soil)} %` },
    { part: "solar", label: `Light ${fmt(v.light)} klx` },
  ];
  const i = ethylenePending ? 0 : Math.floor(state.tick / 6) % seq.length;
  return seq[i];
}

export const STATION_STAGES: { part: GradingStationPart; name: string }[] = [
  { part: "load-cell", name: "Weight" },
  { part: "camera", name: "Size" },
  { part: "refractometer", name: "Brix" },
  { part: "probe", name: "Firmness" },
  { part: "screen", name: "Grade" },
];

/** The newest batch still being measured, if any. */
export function gradingBatch(state: DemoState): BatchState | null {
  return state.batches.find((b) => gradingStep(state, b) < 5) ?? null;
}

export function stationFocus(state: DemoState): { part: GradingStationPart | null; label: string | null; batchId: string | null; step: number } {
  const b = gradingBatch(state);
  if (!b) return { part: null, label: null, batchId: null, step: 5 };
  const spec = demoBatchById(b.id);
  const step = gradingStep(state, b);
  const labels = [
    `${fmt(spec.kg)} kg`,
    `${fmt(spec.sizeMm)} mm`,
    `Brix ${spec.brix.toFixed(1)}°`,
    `${spec.firmnessN.toFixed(1)} N`,
    `${demoGradeLabel[spec.grade]} grade`,
  ];
  return { part: STATION_STAGES[step].part, label: `${b.id} · ${labels[step]}`, batchId: b.id, step };
}

