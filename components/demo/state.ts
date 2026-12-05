/**
 * Harvest-day state machine. One reducer, one `tick` action that advances the
 * simulated clock by a minute. Everything the UI shows is either stored here or
 * derived by the pure selectors below, so a reset is just the initial state.
 */
import {
  AUCTION_PRICE_PER_KG,
  DEMO_HUB,
  HERO_CONTRACTED_KG,
  cropLabel,
  demoBatchById,
  demoBatches,
  demoDestinationById,
  demoDestinations,
  demoGradeLabel,
  farmById,
  type DemoBatchSpec,
  type DemoDestination,
  type DemoGrade,
} from "@/lib/mock-data";
import {
  ETHYLENE_ALERT_TICK,
  NODES,
  REPORT_EVERY,
  TOTAL_TICKS,
  clockAt,
  fmt,
  forecastAt,
  inOutage,
  readingAt,
  readingFlag,
  reportsAt,
  type NodeReading,
} from "./sim";

/* ---------- types ---------- */

export type DemoPhase = "idle" | "running" | "paused" | "complete";
export type Speed = 1 | 4;
export type RouteStage = "accepted" | "in_transit" | "delivered";
export type AlertKind = "ethylene" | "surplus" | "shortage";

export type ReadingRow = { id: string; tick: number; nodeIndex: number; values: NodeReading };
export type RaisedAlert = { id: string; kind: AlertKind; tick: number; done: boolean };
export type BatchState = { id: string; arrivedTick: number; routedTo: string | null; routedTick: number; routedBy: "you" | "auto" | null };
export type EventKind = "run" | "alert" | "batch" | "route" | "status" | "action" | "done";
export type EventRow = { id: number; tick: number; kind: EventKind; text: string };

export type DemoState = {
  phase: DemoPhase;
  speed: Speed;
  tick: number;
  auto: boolean;
  /** After the day ends: true once the summary is dismissed to browse the tabs. */
  reviewing: boolean;
  readings: ReadingRow[]; // newest first
  alerts: RaisedAlert[]; // newest first
  batches: BatchState[]; // newest first
  events: EventRow[]; // newest first
  nextEventId: number;
};

export const initialState: DemoState = {
  phase: "idle",
  speed: 1,
  tick: 0,
  auto: false,
  reviewing: false,
  readings: [],
  alerts: [],
  batches: [],
  events: [],
  nextEventId: 1,
};

/** Alerts raised by the simulation, in time order. */
export const ALERT_SCRIPT: { id: string; kind: AlertKind; tick: number }[] = [
  { id: "al-ethylene", kind: "ethylene", tick: ETHYLENE_ALERT_TICK },
  { id: "al-surplus", kind: "surplus", tick: 64 },
  { id: "al-shortage", kind: "shortage", tick: 90 },
];

export const SHORTAGE_DEST_ID = "dest-bayline";

export type Action =
  | { type: "start" }
  | { type: "pause" }
  | { type: "resume" }
  | { type: "reset" }
  | { type: "speed"; speed: Speed }
  | { type: "auto"; on: boolean }
  | { type: "review"; on: boolean }
  | { type: "tick" }
  | { type: "route"; batchId: string; destId: string; by?: "you" | "auto" }
  | { type: "unroute"; batchId: string }
  | { type: "ackAlert"; alertId: string };

/* ---------- selectors ---------- */

/** Ticks a batch spends on the station before its grade is final: five measurements, three minutes each. */
export const GRADING_TICKS = 15;

/** 0 to 4: the measurement in progress (weight, size, Brix, firmness, grade). 5: graded. */
export function gradingStep(state: DemoState, b: BatchState): number {
  return Math.min(5, Math.floor((state.tick - b.arrivedTick) / 3));
}

export function routeStage(b: BatchState, tick: number): RouteStage | null {
  if (!b.routedTo) return null;
  const d = tick - b.routedTick;
  if (d < 6) return "accepted";
  if (d < 24) return "in_transit";
  return "delivered";
}

export const stageLabel: Record<RouteStage, string> = {
  accepted: "Accepted",
  in_transit: "In transit",
  delivered: "Delivered",
};

export function routedKg(state: DemoState, destId: string): number {
  return state.batches.reduce((s, b) => (b.routedTo === destId ? s + demoBatchById(b.id).kg : s), 0);
}

export function remainingKg(state: DemoState, dest: DemoDestination): number {
  if (dest.needKg === null) return Number.POSITIVE_INFINITY;
  return Math.max(0, dest.needKg - routedKg(state, dest.id));
}

export function canRoute(state: DemoState, batchId: string, destId: string): { ok: boolean; reason?: string } {
  const b = state.batches.find((x) => x.id === batchId);
  const spec = demoBatchById(batchId);
  const dest = demoDestinationById(destId);
  if (!b) return { ok: false, reason: "This batch has not reached the station yet" };
  if (b.routedTo) return { ok: false, reason: "This batch is already routed" };
  if (gradingStep(state, b) < 5) return { ok: false, reason: "The station is still grading this batch" };
  if (state.phase === "complete") return { ok: false, reason: "The day is complete: run it again to route more batches" };
  if (!dest.accepts.includes(spec.grade)) return { ok: false, reason: `${dest.name} does not take ${demoGradeLabel[spec.grade]} grade` };
  const left = remainingKg(state, dest);
  if (left <= 0) return { ok: false, reason: `${dest.name} has no open need left` };
  if (left < spec.kg) return { ok: false, reason: `${dest.name} has ${fmt(left)} kg open, this batch is ${fmt(spec.kg)} kg` };
  return { ok: true };
}

export function bestMatch(state: DemoState, spec: DemoBatchSpec): string | null {
  return spec.options.find((id) => canRoute(state, spec.id, id).ok) ?? null;
}

export function waitingBatches(state: DemoState): BatchState[] {
  return state.batches.filter((b) => !b.routedTo);
}

/** The batch that would clear the buyer's shortage, if one is waiting. */
export function shortageFix(state: DemoState): { batchId: string; destId: string } | null {
  const dest = demoDestinationById(SHORTAGE_DEST_ID);
  const candidates = waitingBatches(state)
    .map((b) => demoBatchById(b.id))
    .filter((spec) => spec.options.includes(dest.id) && canRoute(state, spec.id, dest.id).ok);
  if (candidates.length === 0) return null;
  const best = candidates.sort((a, b) => b.kg - a.kg)[0];
  return { batchId: best.id, destId: dest.id };
}

export function openAlerts(state: DemoState): RaisedAlert[] {
  return state.alerts.filter((a) => {
    if (a.done) return false;
    if (a.kind === "shortage") return remainingKg(state, demoDestinationById(SHORTAGE_DEST_ID)) > 0;
    return true;
  });
}

export type NodeStatus = {
  index: number;
  state: "idle" | "ok" | "warning";
  label: string;
  note: string | null;
  values: NodeReading | null;
  lastTick: number | null;
};

export function nodeStatus(state: DemoState, index: number): NodeStatus {
  const last = state.readings.find((r) => r.nodeIndex === index);
  if (!last) return { index, state: "idle", label: "Not reporting yet", note: null, values: null, lastTick: null };
  const gap = state.tick - last.tick;
  const stale = gap > REPORT_EVERY + 4 || inOutage(index, state.tick);
  if (stale) {
    return { index, state: "warning", label: "No report", note: `Last reading ${gap} min ago, check the node`, values: last.values, lastTick: last.tick };
  }
  const flag = readingFlag(last.values);
  return { index, state: "ok", label: "Sensor OK", note: flag, values: last.values, lastTick: last.tick };
}

export type Totals = {
  gradedKg: number;
  gradedByGrade: Record<DemoGrade, number>;
  routedKg: number;
  keptKg: number;
  compostKg: number;
  waitingKg: number;
  waitingCount: number;
  earnedQar: number;
  auctionQar: number;
  buyersServed: number;
  buyersWithNeed: number;
  routedCount: number;
};

export function totals(state: DemoState): Totals {
  const gradedByGrade: Record<DemoGrade, number> = { fresh: 0, process: 0, compost: 0 };
  let gradedKg = 0;
  let routed = 0;
  let kept = 0;
  let compost = 0;
  let waitingKg = 0;
  let waitingCount = 0;
  let earned = 0;
  let auction = 0;
  let routedCount = 0;
  const served = new Set<string>();
  for (const b of state.batches) {
    const spec = demoBatchById(b.id);
    gradedKg += spec.kg;
    gradedByGrade[spec.grade] += spec.kg;
    if (!b.routedTo) {
      waitingKg += spec.kg;
      waitingCount += 1;
      continue;
    }
    const dest = demoDestinationById(b.routedTo);
    routed += spec.kg;
    routedCount += 1;
    if (dest.kind === "compost") {
      compost += spec.kg;
      continue;
    }
    kept += spec.kg;
    served.add(dest.id);
    if (dest.pricePerKg > 0) {
      earned += spec.kg * dest.pricePerKg;
      auction += spec.kg * AUCTION_PRICE_PER_KG[spec.crop];
    }
  }
  return {
    gradedKg,
    gradedByGrade,
    routedKg: routed,
    keptKg: kept,
    compostKg: compost,
    waitingKg,
    waitingCount,
    earnedQar: earned,
    auctionQar: auction,
    buyersServed: served.size,
    buyersWithNeed: demoDestinations.filter((d) => d.kind !== "compost").length,
    routedCount,
  };
}

export function summaryText(state: DemoState): string {
  const t = totals(state);
  const g = t.gradedByGrade;
  const parts: string[] = [];
  parts.push(
    `Station 02 graded ${state.batches.length} batches, ${fmt(t.gradedKg)} kg: ${fmt(g.fresh)} kg Fresh, ${fmt(g.process)} kg Processing, ${fmt(g.compost)} kg Compost.`,
  );
  if (t.routedCount === 0) {
    parts.push("No batch was routed, so nothing reached a buyer.");
  } else {
    const gain = t.earnedQar - t.auctionQar;
    parts.push(
      `${fmt(t.routedKg)} kg was routed in ${t.routedCount} ${t.routedCount === 1 ? "batch" : "batches"} to ${t.buyersServed} ${t.buyersServed === 1 ? "buyer" : "buyers"}, and ${fmt(t.keptKg)} kg was kept from loss.`,
    );
    if (t.earnedQar > 0) {
      parts.push(
        `Farms earn an estimated QAR ${fmt(t.earnedQar)}${gain > 0 ? `, QAR ${fmt(gain)} more than the same kg at auction price` : ""}.`,
      );
    }
    if (t.compostKg > 0) parts.push(`${fmt(t.compostKg)} kg goes to compost.`);
  }
  if (t.waitingCount > 0) {
    parts.push(`${t.waitingCount} ${t.waitingCount === 1 ? "batch" : "batches"} (${fmt(t.waitingKg)} kg) ${t.waitingCount === 1 ? "is" : "are"} still waiting for a decision.`);
  }
  return parts.join(" ");
}

export function csvText(state: DemoState): string {
  const head = [
    "batch_id", "arrived", "farm", "crop", "kg", "grade", "brix_deg", "firmness_n", "size_mm",
    "routed_to", "routed_by", "status", "est_price_qar_per_kg", "est_qar",
  ];
  const q = (v: string | number) => {
    const s = String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const rows = [...state.batches].reverse().map((b) => {
    const spec = demoBatchById(b.id);
    const dest = b.routedTo ? demoDestinationById(b.routedTo) : null;
    const stage = routeStage(b, state.tick);
    return [
      spec.id, clockAt(b.arrivedTick), farmById(spec.farmId).name, spec.crop, spec.kg, spec.grade,
      spec.brix, spec.firmnessN, spec.sizeMm,
      dest?.name ?? "", b.routedBy ?? "", stage ?? "waiting",
      dest ? dest.pricePerKg.toFixed(2) : "", dest ? (dest.pricePerKg * spec.kg).toFixed(2) : "",
    ].map(q).join(",");
  });
  return [head.join(","), ...rows].join("\n");
}

/* ---------- reducer helpers ---------- */

function log(s: DemoState, tick: number, kind: EventKind, text: string): DemoState {
  return { ...s, events: [{ id: s.nextEventId, tick, kind, text }, ...s.events], nextEventId: s.nextEventId + 1 };
}

function applyRoute(s: DemoState, batchId: string, destId: string, by: "you" | "auto"): DemoState {
  if (!canRoute(s, batchId, destId).ok) return s;
  const spec = demoBatchById(batchId);
  const dest = demoDestinationById(destId);
  const next = {
    ...s,
    batches: s.batches.map((b) => (b.id === batchId ? { ...b, routedTo: destId, routedTick: s.tick, routedBy: by } : b)),
  };
  const verb = by === "auto" ? "Auto-routed" : "Routed";
  return log(next, s.tick, "route", `${verb} ${fmt(spec.kg)} kg ${cropLabel[spec.crop].plural} (${spec.id}) to ${dest.name}`);
}

function autoRouteWaiting(s: DemoState): DemoState {
  let next = s;
  for (const b of [...s.batches].reverse()) {
    if (b.routedTo) continue;
    const dest = bestMatch(next, demoBatchById(b.id));
    if (dest) next = applyRoute(next, b.id, dest, "auto");
  }
  return next;
}

function advance(s: DemoState): DemoState {
  const t = s.tick + 1;
  let next: DemoState = { ...s, tick: t };

  // readings
  const fresh: ReadingRow[] = [];
  NODES.forEach((_, i) => {
    if (reportsAt(i, t)) fresh.push({ id: `${t}-${i}`, tick: t, nodeIndex: i, values: readingAt(i, t) });
  });
  if (fresh.length) next = { ...next, readings: [...fresh.reverse(), ...next.readings] };

  // alerts
  for (const a of ALERT_SCRIPT) {
    if (a.tick !== t) continue;
    next = { ...next, alerts: [{ id: a.id, kind: a.kind, tick: t, done: false }, ...next.alerts] };
    const text =
      a.kind === "ethylene"
        ? "Alert: ethylene rising in row 4 at Oasis Row Farm"
        : a.kind === "surplus"
          ? `Alert: predicted surplus ${fmt(Math.round(forecastAt(t).mean / 10) * 10 - HERO_CONTRACTED_KG)} kg tomatoes vs contracts`
          : "Alert: Bayline Hotel short 80 kg tomatoes for Thursday";
    next = log(next, t, "alert", text);
  }

  // batches reach the station
  for (const spec of demoBatches) {
    if (spec.arriveTick !== t) continue;
    next = { ...next, batches: [{ id: spec.id, arrivedTick: t, routedTo: null, routedTick: 0, routedBy: null }, ...next.batches] };
    next = log(next, t, "batch", `Batch ${spec.id} reached ${DEMO_HUB.station}: ${fmt(spec.kg)} kg ${cropLabel[spec.crop].plural} from ${farmById(spec.farmId).name}`);
  }
  for (const spec of demoBatches) {
    if (spec.arriveTick + GRADING_TICKS !== t) continue;
    next = log(next, t, "batch", `Batch ${spec.id} graded ${demoGradeLabel[spec.grade]}`);
  }

  // delivery progress
  for (const b of next.batches) {
    if (!b.routedTo) continue;
    const before = routeStage(b, t - 1);
    const after = routeStage(b, t);
    if (before !== after && after && after !== "accepted") {
      const dest = demoDestinationById(b.routedTo);
      next = log(next, t, "status", `${b.id} ${after === "in_transit" ? "in transit to" : "delivered to"} ${dest.name}`);
    }
  }

  if (next.auto) next = autoRouteWaiting(next);

  if (t >= TOTAL_TICKS) {
    next = { ...next, phase: "complete" };
    next = log(next, t, "done", "Harvest day complete");
  }
  return next;
}

export function reducer(state: DemoState, action: Action): DemoState {
  switch (action.type) {
    case "start": {
      if (state.phase === "running" || state.phase === "paused") return state;
      const fresh: DemoState = { ...initialState, speed: state.speed, auto: state.auto, phase: "running" };
      return log(fresh, 0, "run", "Harvest day started at the Al Khor hub");
    }
    case "pause":
      return state.phase === "running" ? { ...state, phase: "paused" } : state;
    case "resume":
      return state.phase === "paused" ? { ...state, phase: "running" } : state;
    case "reset":
      return { ...initialState, speed: state.speed, auto: state.auto };
    case "speed":
      return { ...state, speed: action.speed };
    case "auto": {
      let next: DemoState = { ...state, auto: action.on };
      if (action.on && (next.phase === "running" || next.phase === "paused")) next = autoRouteWaiting(next);
      return next;
    }
    case "review":
      return { ...state, reviewing: action.on };
    case "tick":
      return state.phase === "running" ? advance(state) : state;
    case "route":
      return applyRoute(state, action.batchId, action.destId, action.by ?? "you");
    case "unroute": {
      const b = state.batches.find((x) => x.id === action.batchId);
      if (!b || !b.routedTo || routeStage(b, state.tick) !== "accepted" || state.phase === "complete") return state;
      const dest = demoDestinationById(b.routedTo);
      const next = {
        ...state,
        batches: state.batches.map((x) => (x.id === b.id ? { ...x, routedTo: null, routedTick: 0, routedBy: null } : x)),
      };
      return log(next, state.tick, "route", `Undid route of ${b.id} to ${dest.name}, batch is waiting again`);
    }
    case "ackAlert": {
      const a = state.alerts.find((x) => x.id === action.alertId);
      if (!a || a.done) return state;
      const next = { ...state, alerts: state.alerts.map((x) => (x.id === a.id ? { ...x, done: true } : x)) };
      if (a.kind === "ethylene") return log(next, state.tick, "action", "Row 4 harvest at Oasis Row Farm brought forward 2 days");
      if (a.kind === "surplus") {
        const buyers = demoDestinations.filter((d) => d.crop === "tomato").length;
        return log(next, state.tick, "action", `Offered ${fmt(Math.round(forecastAt(state.tick).mean / 10) * 10 - HERO_CONTRACTED_KG)} kg tomatoes to ${buyers} buyers`);
      }
      return next;
    }
    default:
      return state;
  }
}
