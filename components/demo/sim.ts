/**
 * Deterministic harvest-day simulation: pure functions of the tick number.
 * No Math.random and no Date, so server and client render the same output and
 * every run of the demo tells the same story.
 */
import { DEMO_HUB, HERO_FORECAST_KG, demoNodeFarmIds, farmById, type Crop } from "@/lib/mock-data";

export const TOTAL_TICKS = DEMO_HUB.totalTicks;

/* ---------- formatting (one number format on the screen: en-US grouping) ---------- */

export const fmt = (n: number, digits = 0) =>
  n.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });

export function clockAt(tick: number): string {
  const m = DEMO_HUB.startMinute + tick;
  const h = Math.floor(m / 60) % 24;
  return `${String(h).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
}

export function elapsedAt(tick: number): string {
  const h = Math.floor(tick / 60);
  const m = tick % 60;
  return h > 0 ? `${h} h ${String(m).padStart(2, "0")} min` : `${m} min`;
}

/* ---------- nodes ---------- */

export type DemoNode = { id: string; farmName: string; area: string; crop: Crop; hero: boolean };

export const NODES: DemoNode[] = demoNodeFarmIds.map((farmId, i) => {
  const f = farmById(farmId);
  return { id: f.sensorId, farmName: f.name, area: f.area, crop: f.crop, hero: i === 0 };
});

/** Each node reports every 8 minutes, staggered by 2. */
export const REPORT_EVERY = 8;
/** The Nakhla Bay node loses its link for a stretch, so its status is derived, not scripted text. */
const OUTAGE = { node: 1, from: 144, to: 200 } as const;

export function reportsAt(nodeIndex: number, tick: number): boolean {
  if (tick < 1) return false;
  if (nodeIndex === OUTAGE.node && tick >= OUTAGE.from && tick < OUTAGE.to) return false;
  return tick % REPORT_EVERY === nodeIndex * 2;
}

export function inOutage(nodeIndex: number, tick: number): boolean {
  return nodeIndex === OUTAGE.node && tick >= OUTAGE.from && tick < OUTAGE.to;
}

/* ---------- readings ---------- */

export type MetricKey = "ethylene" | "temp" | "humidity" | "soil" | "light";

export const METRICS: { key: MetricKey; label: string; short: string; unit: string; decimals: number }[] = [
  { key: "ethylene", label: "Ethylene", short: "C2H4", unit: "ppm", decimals: 2 },
  { key: "temp", label: "Temperature", short: "Temp", unit: "°C", decimals: 1 },
  { key: "humidity", label: "Humidity", short: "Humidity", unit: "%", decimals: 0 },
  { key: "soil", label: "Soil moisture", short: "Soil", unit: "%", decimals: 0 },
  { key: "light", label: "Light", short: "Light", unit: "klx", decimals: 0 },
];

export type NodeReading = Record<MetricKey, number>;

function noise(i: number, seed: number) {
  const x = Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453;
  return x - Math.floor(x) - 0.5;
}

const PROFILES = [
  { temp: 22.5, tempRise: 6.0, hum: 66, humFall: 18, soil: 36, soilFall: 3, eth: 0.25 },
  { temp: 23.0, tempRise: 5.0, hum: 72, humFall: 14, soil: 41, soilFall: 4, eth: 0.15 },
  { temp: 20.0, tempRise: 5.5, hum: 64, humFall: 12, soil: 31, soilFall: 8, eth: 0.12 },
  { temp: 22.0, tempRise: 5.5, hum: 62, humFall: 15, soil: 34, soilFall: 3, eth: 0.18 },
] as const;

export function readingAt(nodeIndex: number, tick: number): NodeReading {
  const p = PROFILES[nodeIndex];
  const prog = tick / TOTAL_TICKS;
  const s = nodeIndex * 11 + 5;
  const eth =
    nodeIndex === 0
      ? p.eth + 1.5 / (1 + Math.exp(-(tick - 26) / 9)) + noise(tick, s + 3) * 0.06
      : p.eth + prog * 0.12 + noise(tick, s + 3) * 0.05;
  return {
    ethylene: +Math.max(0.05, eth).toFixed(2),
    temp: +(p.temp + p.tempRise * Math.sin((prog * Math.PI) / 1.6) + noise(tick, s) * 0.5).toFixed(1),
    humidity: Math.round(p.hum - p.humFall * prog + noise(tick, s + 1) * 2),
    soil: Math.round(p.soil - p.soilFall * prog + noise(tick, s + 2) * 1.2),
    light: Math.round(3 + 49 * Math.pow(prog, 0.85) + noise(tick, s + 4) * 1.5),
  };
}

export const ETHYLENE_FLAG_PPM = 1.0;
export const SOIL_LOW_PCT = 26;

/** First report of the hero node at or above the ethylene threshold. */
export const ETHYLENE_ALERT_TICK = (() => {
  for (let t = 1; t <= TOTAL_TICKS; t++) {
    if (reportsAt(0, t) && readingAt(0, t).ethylene >= ETHYLENE_FLAG_PPM) return t;
  }
  return 40;
})();

export function readingFlag(v: NodeReading): string | null {
  if (v.ethylene >= ETHYLENE_FLAG_PPM) return "Ethylene rising";
  if (v.soil < SOIL_LOW_PCT) return "Soil moisture low";
  return null;
}

/* ---------- forecast (hero farm, harvest kg) ---------- */

export type Forecast = { mean: number; low: number; high: number; half: number };

/** Mean settles within the first hour; the range narrows as readings arrive. */
export function forecastAt(tick: number): Forecast {
  const fast = Math.exp(-tick / 12);
  const mean = HERO_FORECAST_KG - 240 * fast + noise(tick, 3) * 6;
  const half = 300 * Math.exp(-tick / 70) + 24;
  return { mean, low: mean - half, high: mean + half, half };
}

export const FORECAST_STEP = 6;

export type ForecastPoint = { t: number; mean: number; low: number; band: number };

export function forecastSeries(tick: number): ForecastPoint[] {
  const out: ForecastPoint[] = [];
  for (let t = 0; t <= tick; t += FORECAST_STEP) out.push(point(t));
  if (tick % FORECAST_STEP !== 0) out.push(point(tick));
  return out;
}
function point(t: number): ForecastPoint {
  const f = forecastAt(t);
  return { t, mean: Math.round(f.mean), low: Math.round(f.low), band: Math.round(f.high - f.low) };
}

export type MetricPoint = { t: number } & Record<string, number | null>;

export function metricSeries(metric: MetricKey, tick: number): MetricPoint[] {
  const out: MetricPoint[] = [];
  const push = (t: number) => {
    const row: MetricPoint = { t };
    NODES.forEach((_, i) => {
      row[`n${i}`] = inOutage(i, t) ? null : readingAt(i, t)[metric];
    });
    out.push(row);
  };
  for (let t = 0; t <= tick; t += FORECAST_STEP) push(t);
  if (tick % FORECAST_STEP !== 0) push(tick);
  return out;
}
