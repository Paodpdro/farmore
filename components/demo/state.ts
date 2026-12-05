import {
  type AttentionItem,
  type DemoAction,
  type DemoTab,
  type Match,
  type MatchStatus,
  type SensorStatus,
  type YieldForecast,
  cropLabel,
  establishmentById,
  establishments,
  farmById,
  heroFarm,
  heroForecast,
  heroForecastBefore,
  initialAttention,
  matches as seedMatches,
} from "@/lib/mock-data";

export type ActivityItem = {
  id: string;
  text: string;
  tone: "healthy" | "surplus" | "shortage" | "info";
};

export type Toast = { id: number; text: string; undoMatchId?: string };

export type DemoState = {
  tab: DemoTab;
  sensorStatus: SensorStatus;
  /** index (minute) of the newest visible sensor reading */
  sensorT: number;
  forecast: YieldForecast;
  surplusDetected: boolean;
  matches: Match[];
  /** matches parked with "Hold for next week" */
  heldMatches: Match[];
  heldKg: number;
  declined: Match[];
  rescuedKg: number;
  attention: AttentionItem[];
  activity: ActivityItem[];
  toast: Toast | null;
  playing: boolean;
  /** current walkthrough step, -1 when none */
  stepIndex: number;
  seq: number;
};

export type DemoReducerAction =
  | DemoAction
  | { type: "setSensorT"; t: number }
  | { type: "tick" }
  | { type: "runForecast" }
  | { type: "decline"; matchId: string }
  | { type: "undoDecline"; matchId: string }
  | { type: "hold"; matchId: string }
  | { type: "release"; matchId: string }
  | { type: "split"; matchId: string }
  | { type: "start" }
  | { type: "stop" }
  | { type: "setStep"; index: number }
  | { type: "dismissToast" }
  | { type: "reset" };

/* ------------------------------------------------------------------ */
/* Constants & helpers                                                 */
/* ------------------------------------------------------------------ */

export const SENSOR_WINDOW = 20;
export const SENSOR_LAST_T = 59;
const crop = cropLabel[heroFarm.crop].plural;

export const STATUS_ORDER: MatchStatus[] = ["suggested", "accepted", "in_transit", "delivered"];

export function isDonation(m: Match) {
  return establishmentById(m.establishmentId).type === "food_bank";
}

export function matchTitle(m: Match) {
  const e = establishmentById(m.establishmentId);
  return isDonation(m) ? `Donate surplus to ${e.name}` : `Send ${m.kg} kg to ${e.name}`;
}

export function matchDetail(m: Match) {
  const c = cropLabel[m.crop].plural;
  return isDonation(m)
    ? `${m.kg} kg of ${c} · ${m.distanceKm} km · donation, free of charge`
    : `short on ${c}, ${m.distanceKm} km`;
}

function haversineKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const r = (d: number) => (d * Math.PI) / 180;
  const h =
    Math.sin(r(b.lat - a.lat) / 2) ** 2 +
    Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(r(b.lng - a.lng) / 2) ** 2;
  return Math.round(2 * 6371 * Math.asin(Math.sqrt(h)));
}

/** Another establishment short on this crop that has no match yet, or null. */
export function splitCandidate(s: DemoState, m: Match) {
  if (m.kg < 2) return null;
  const used = new Set([...s.matches, ...s.heldMatches].map((x) => x.establishmentId));
  const half = Math.floor(m.kg / 2);
  const cands = establishments.filter(
    (e) => !used.has(e.id) && e.shortages.some((x) => x.crop === m.crop),
  );
  return cands.find((e) => e.shortages.some((x) => x.crop === m.crop && x.kgNeeded >= half)) ?? cands[0] ?? null;
}

export function surplusBreakdown(s: DemoState) {
  const total = s.surplusDetected ? s.forecast.surplusKg : 0;
  const committed = s.matches
    .filter((m) => m.status !== "suggested")
    .reduce((sum, m) => sum + m.kg, 0);
  const open = Math.max(0, total - committed - s.heldKg);
  return { total, committed, held: s.heldKg, open };
}

function surplusAttention(kg: number): AttentionItem {
  return {
    id: "att-surplus",
    tone: "surplus",
    title: `${kg} kg of ${crop} surplus detected`,
    detail: "Predicted harvest is higher than your existing orders.",
  };
}

function shortageAttention(ms: Match[]): AttentionItem {
  const names = ms.map((m) => establishmentById(m.establishmentId).name);
  return {
    id: "att-shortage",
    tone: "shortage",
    title: `${ms.length} kitchens short on ${crop} nearby`,
    detail: names.join(", "),
  };
}

function addAttention(list: AttentionItem[], item: AttentionItem) {
  return list.some((a) => a.id === item.id) ? list : [item, ...list];
}

function note(
  s: DemoState,
  text: string,
  tone: ActivityItem["tone"],
  toast?: string | { text: string; undoMatchId?: string },
): Pick<DemoState, "seq" | "activity" | "toast"> {
  const seq = s.seq + 1;
  return {
    seq,
    activity: [{ id: `act-${seq}`, text, tone }, ...s.activity].slice(0, 12),
    toast: toast === undefined ? s.toast : { id: seq, ...(typeof toast === "string" ? { text: toast } : toast) },
  };
}

const updateMatch = (list: Match[], id: string, fn: (m: Match) => Match) =>
  list.map((m) => (m.id === id ? fn(m) : m));

/* ------------------------------------------------------------------ */
/* Initial state                                                       */
/* ------------------------------------------------------------------ */

const base: DemoState = {
  tab: "overview",
  sensorStatus: "online",
  sensorT: SENSOR_LAST_T,
  forecast: heroForecast,
  surplusDetected: false,
  matches: [],
  heldMatches: [],
  heldKg: 0,
  declined: [],
  rescuedKg: 0,
  attention: initialAttention,
  activity: [],
  toast: null,
  playing: false,
  stepIndex: -1,
  seq: 0,
};

function withForecast(s: DemoState): DemoState {
  const ms = seedMatches.map((m) => ({ ...m }));
  return {
    ...s,
    forecast: heroForecast,
    sensorStatus: "online",
    surplusDetected: true,
    matches: ms,
    attention: addAttention(addAttention(s.attention, shortageAttention(ms)), surplusAttention(heroForecast.surplusKg)),
  };
}

/**
 * Decision: a first-time visitor lands on the AFTER-forecast state (forecast
 * done, surplus detected, 3 suggested matches) so every tab is meaningful.
 * "Play walkthrough" first rewinds to BEFORE_STATE and then replays the story.
 */
export const initialState: DemoState = withForecast(base);

const BEFORE_STATE: DemoState = {
  ...base,
  sensorStatus: "offline",
  sensorT: SENSOR_WINDOW - 1,
  forecast: heroForecastBefore,
};

/* ------------------------------------------------------------------ */
/* Reducer                                                             */
/* ------------------------------------------------------------------ */

export function reducer(s: DemoState, a: DemoReducerAction): DemoState {
  switch (a.type) {
    case "reset":
      return initialState;
    case "start":
      return { ...BEFORE_STATE, playing: true, stepIndex: -1 };
    case "stop":
      return { ...s, playing: false, stepIndex: -1 };
    case "setStep":
      return { ...s, stepIndex: a.index };
    case "dismissToast":
      return s.toast ? { ...s, toast: null } : s;
    case "selectTab":
      return { ...s, tab: a.tab };
    case "setSensorStatus":
      return {
        ...s,
        sensorStatus: a.status,
        ...(a.status === "syncing" ? note(s, `Sensor ${heroFarm.sensorId} is syncing`, "info") : {}),
      };
    case "streamReadings":
      return {
        ...s,
        sensorStatus: "online",
        sensorT: Math.max(s.sensorT, SENSOR_WINDOW - 1),
        ...note(s, `Sensor ${heroFarm.sensorId} streaming live readings`, "healthy"),
      };
    case "setSensorT":
      return { ...s, sensorT: Math.min(SENSOR_LAST_T, Math.max(SENSOR_WINDOW - 1, a.t)) };
    case "tick":
      return { ...s, sensorT: s.sensorT >= SENSOR_LAST_T ? SENSOR_WINDOW - 1 : s.sensorT + 1 };
    case "updateForecast":
      return {
        ...s,
        forecast: a.forecast,
        ...note(
          s,
          `Forecast updated: ${a.forecast.predictedKg.toLocaleString("en-US")} kg at ${Math.round(a.forecast.confidence * 100)}% confidence`,
          "info",
        ),
      };
    case "surplusDetected":
      return {
        ...s,
        surplusDetected: true,
        attention: addAttention(s.attention, surplusAttention(a.kg)),
        ...note(s, `Surplus detected: ${a.kg} kg of ${crop}`, "surplus"),
      };
    case "runForecast": {
      const next = withForecast(s);
      return {
        ...next,
        ...note(next, `Forecast re-run: ${heroForecast.surplusKg} kg surplus, 3 matches suggested`, "info", "Forecast complete. 3 matches suggested."),
      };
    }
    case "suggestMatches": {
      const add = seedMatches
        .filter((m) => a.matchIds.includes(m.id) && ![...s.matches, ...s.heldMatches].some((x) => x.id === m.id))
        .map((m) => ({ ...m, status: "suggested" as const }));
      if (add.length === 0) return s;
      const all = [...s.matches, ...add];
      return {
        ...s,
        matches: all,
        attention: addAttention(s.attention, shortageAttention(all)),
        ...note(s, `${add.length} matches suggested`, "shortage"),
      };
    }
    case "acceptMatch": {
      const m = s.matches.find((x) => x.id === a.matchId);
      if (!m || m.status !== "suggested") return s;
      const e = establishmentById(m.establishmentId);
      const text = isDonation(m)
        ? `Donation accepted: ${m.kg} kg to ${e.name}`
        : `Accepted: ${m.kg} kg to ${e.name}`;
      return {
        ...s,
        matches: updateMatch(s.matches, m.id, (x) => ({ ...x, status: "accepted" })),
        ...note(s, text, "surplus", text),
      };
    }
    case "advanceMatch": {
      const m = s.matches.find((x) => x.id === a.matchId);
      if (!m) return s;
      if (STATUS_ORDER.indexOf(a.status) !== STATUS_ORDER.indexOf(m.status) + 1) return s;
      const e = establishmentById(m.establishmentId);
      const matchesNext = updateMatch(s.matches, m.id, (x) => ({ ...x, status: a.status }));
      if (a.status === "delivered") {
        const text = `Delivered: ${m.kg} kg to ${e.name}`;
        return {
          ...s,
          matches: matchesNext,
          rescuedKg: s.rescuedKg + m.kg,
          attention: addAttention(s.attention, {
            id: `att-delivered-${m.id}`,
            tone: "healthy",
            title: `${m.kg} kg delivered to ${e.name}`,
            detail: "Rescued instead of wasted.",
          }),
          ...note(s, text, "healthy", `${text}. Food rescued.`),
        };
      }
      const text = `In transit: ${m.kg} kg to ${e.name}`;
      return { ...s, matches: matchesNext, ...note(s, text, "info", text) };
    }
    case "decline": {
      const m = s.matches.find((x) => x.id === a.matchId);
      if (!m || m.status !== "suggested") return s;
      const e = establishmentById(m.establishmentId);
      return {
        ...s,
        matches: s.matches.filter((x) => x.id !== m.id),
        declined: [...s.declined, m],
        ...note(s, `Declined: ${m.kg} kg to ${e.name}`, "shortage", {
          text: `Declined ${e.name}.`,
          undoMatchId: m.id,
        }),
      };
    }
    case "undoDecline": {
      const m = s.declined.find((x) => x.id === a.matchId);
      if (!m) return s;
      return {
        ...s,
        declined: s.declined.filter((x) => x.id !== m.id),
        matches: [...s.matches, m],
        ...note(s, `Restored suggestion: ${establishmentById(m.establishmentId).name}`, "info", "Suggestion restored."),
      };
    }
    case "hold": {
      const m = s.matches.find((x) => x.id === a.matchId);
      if (!m || m.status !== "suggested") return s;
      return {
        ...s,
        matches: s.matches.filter((x) => x.id !== m.id),
        heldMatches: [...s.heldMatches, m],
        heldKg: s.heldKg + m.kg,
        ...note(s, `Holding ${m.kg} kg for next week`, "surplus", `${m.kg} kg held for next week.`),
      };
    }
    case "release": {
      const m = s.heldMatches.find((x) => x.id === a.matchId);
      if (!m) return s;
      return {
        ...s,
        heldMatches: s.heldMatches.filter((x) => x.id !== m.id),
        heldKg: s.heldKg - m.kg,
        matches: [...s.matches, m],
        ...note(s, `Released ${m.kg} kg back to the market`, "info", `${m.kg} kg released.`),
      };
    }
    case "split": {
      const m = s.matches.find((x) => x.id === a.matchId);
      if (!m || m.status !== "suggested") return s;
      const pick = splitCandidate(s, m);
      if (!pick) return s;
      const half = Math.floor(m.kg / 2);
      const need = pick.shortages.find((x) => x.crop === m.crop)?.kgNeeded ?? half;
      const kg2 = Math.min(half, need);
      const farm = farmById(m.farmId);
      const second: Match = {
        id: `match-split-${pick.id}`,
        farmId: m.farmId,
        establishmentId: pick.id,
        crop: m.crop,
        kg: kg2,
        distanceKm: haversineKm(farm, pick),
        status: "suggested",
      };
      const first = { ...m, kg: m.kg - kg2 };
      const e = establishmentById(m.establishmentId);
      return {
        ...s,
        matches: [...s.matches.map((x) => (x.id === m.id ? first : x)), second],
        ...note(s, `Split ${m.kg} kg: ${first.kg} to ${e.name}, ${kg2} to ${pick.name}`, "surplus", `Split between ${e.name} and ${pick.name}.`),
      };
    }
    default:
      return s;
  }
}
