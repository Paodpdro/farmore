/**
 * Farmore — shared mock data contract.
 *
 * EVERYTHING here is simulated sample data for a proof-of-concept.
 * All farm and establishment names are FICTIONAL. Coordinates sit inside
 * Qatar's land outline (checked against lib/qatar-outline.ts).
 *
 * The hero map, the dashboard demo, the phases section and the impact
 * section all read from this file so they tell the same story.
 */

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

export type Crop = "tomato" | "cucumber" | "lettuce" | "dates" | "peppers";

export type Farm = {
  id: string;
  name: string;
  area: string; // e.g. "Al Khor"
  lat: number;
  lng: number;
  crop: Crop;
  sensorId: string;
};

export type EstablishmentType = "restaurant" | "hotel" | "cafe" | "food_bank";

export type Establishment = {
  id: string;
  name: string;
  area: string;
  lat: number;
  lng: number;
  type: EstablishmentType;
  shortages: { crop: Crop; kgNeeded: number }[];
};

export type SensorReading = {
  sensorId: string;
  t: number; // minutes from demo start
  soilMoisture: number; // % volumetric water content
  soilTempC: number;
  airTempC: number;
  humidity: number; // % RH
  ec: number; // electrical conductivity, dS/m
};

export type YieldForecast = {
  farmId: string;
  crop: Crop;
  predictedKg: number;
  confidence: number; // 0–1
  harvestInDays: number;
  surplusKg: number;
};

export type MatchStatus = "suggested" | "accepted" | "in_transit" | "delivered";

export type Match = {
  id: string;
  farmId: string;
  establishmentId: string;
  crop: Crop;
  kg: number;
  distanceKm: number;
  status: MatchStatus;
};

/** One point on the yield-forecast chart (Forecast tab, phases mini-chart). */
export type ForecastPoint = {
  day: number; // days from today
  predictedKg: number; // cumulative harvestable kg (model mean)
  lowKg: number; // lower bound of confidence band
  highKg: number; // upper bound of confidence band
  committedKg: number; // cumulative kg already sold under existing contracts
};

/* ------------------------------------------------------------------ */
/* Labels                                                              */
/* ------------------------------------------------------------------ */

export const cropLabel: Record<Crop, { singular: string; plural: string }> = {
  tomato: { singular: "tomato", plural: "tomatoes" },
  cucumber: { singular: "cucumber", plural: "cucumbers" },
  lettuce: { singular: "lettuce", plural: "lettuce" },
  dates: { singular: "date", plural: "dates" },
  peppers: { singular: "pepper", plural: "peppers" },
};

export const establishmentTypeLabel: Record<EstablishmentType, string> = {
  restaurant: "Restaurant",
  hotel: "Hotel",
  cafe: "Café",
  food_bank: "Food bank",
};

export const matchStatusLabel: Record<MatchStatus, string> = {
  suggested: "Suggested",
  accepted: "Accepted",
  in_transit: "In transit",
  delivered: "Delivered",
};

export const SAMPLE_DATA_LABEL = "Live demo · sample data";

/* ------------------------------------------------------------------ */
/* Farms (fictional names, real agricultural areas)                    */
/* ------------------------------------------------------------------ */

export const farms: Farm[] = [
  { id: "farm-oasis-row", name: "Oasis Row Farm", area: "Umm Salal", lat: 25.415, lng: 51.395, crop: "tomato", sensorId: "FS-0412" },
  { id: "farm-nakhla-bay", name: "Nakhla Bay Farm", area: "Al Khor", lat: 25.665, lng: 51.44, crop: "cucumber", sensorId: "FS-0219" },
  { id: "farm-thakhira-shore", name: "Thakhira Shore Growers", area: "Al Thakhira", lat: 25.735, lng: 51.47, crop: "lettuce", sensorId: "FS-0307" },
  { id: "farm-northwind", name: "Northwind Fields", area: "Al Shamal", lat: 26.04, lng: 51.22, crop: "peppers", sensorId: "FS-0108" },
  { id: "farm-dune-line", name: "Dune Line Farm", area: "Al Sheehaniya", lat: 25.37, lng: 51.215, crop: "dates", sensorId: "FS-0533" },
  { id: "farm-rawda-leaf", name: "Rawda Leaf Farm", area: "Al Rayyan", lat: 25.29, lng: 51.33, crop: "lettuce", sensorId: "FS-0621" },
  { id: "farm-ghuwair-greens", name: "Ghuwair Greens", area: "Al Khor", lat: 25.83, lng: 51.27, crop: "tomato", sensorId: "FS-0745" },
];

/** The farm the hero animation zooms to AND the dashboard demo opens with. */
export const HERO_FARM_ID = "farm-oasis-row";

/* ------------------------------------------------------------------ */
/* Establishments (fictional names)                                    */
/* ------------------------------------------------------------------ */

export const establishments: Establishment[] = [
  { id: "est-corniche-table", name: "Corniche Table", area: "West Bay", lat: 25.316, lng: 51.512, type: "restaurant", shortages: [{ crop: "tomato", kgNeeded: 120 }] },
  { id: "est-bayline-hotel", name: "Bayline Hotel", area: "Lusail", lat: 25.42, lng: 51.49, type: "hotel", shortages: [{ crop: "tomato", kgNeeded: 80 }, { crop: "lettuce", kgNeeded: 40 }] },
  { id: "est-shared-plate", name: "Shared Plate Food Bank", area: "Industrial Area", lat: 25.2, lng: 51.43, type: "food_bank", shortages: [{ crop: "tomato", kgNeeded: 150 }, { crop: "cucumber", kgNeeded: 60 }] },
  { id: "est-souq-lane", name: "Souq Lane Café", area: "Msheireb", lat: 25.286, lng: 51.524, type: "cafe", shortages: [{ crop: "cucumber", kgNeeded: 25 }] },
  { id: "est-saffron-salt", name: "Saffron & Salt Kitchen", area: "Al Sadd", lat: 25.284, lng: 51.5, type: "restaurant", shortages: [{ crop: "peppers", kgNeeded: 35 }] },
  { id: "est-dhow-deck", name: "Dhow Deck Café", area: "Old Airport", lat: 25.255, lng: 51.552, type: "cafe", shortages: [] },
  { id: "est-seafront-grand", name: "Seafront Grand Hotel", area: "West Bay", lat: 25.328, lng: 51.506, type: "hotel", shortages: [{ crop: "lettuce", kgNeeded: 55 }] },
  { id: "est-majlis-kitchen", name: "Majlis Kitchen", area: "Al Waab", lat: 25.262, lng: 51.462, type: "restaurant", shortages: [] },
  { id: "est-harbour-lane", name: "Harbour Lane Grill", area: "Al Wakrah", lat: 25.172, lng: 51.585, type: "restaurant", shortages: [{ crop: "tomato", kgNeeded: 45 }] },
  { id: "est-community-table", name: "Community Table Food Bank", area: "Al Gharrafa", lat: 25.34, lng: 51.445, type: "food_bank", shortages: [{ crop: "dates", kgNeeded: 70 }] },
];

/* ------------------------------------------------------------------ */
/* Forecasts                                                           */
/* ------------------------------------------------------------------ */

export const forecasts: YieldForecast[] = [
  { farmId: "farm-oasis-row", crop: "tomato", predictedKg: 1240, confidence: 0.87, harvestInDays: 9, surplusKg: 320 },
  { farmId: "farm-nakhla-bay", crop: "cucumber", predictedKg: 860, confidence: 0.82, harvestInDays: 6, surplusKg: 85 },
  { farmId: "farm-thakhira-shore", crop: "lettuce", predictedKg: 410, confidence: 0.79, harvestInDays: 4, surplusKg: 95 },
  { farmId: "farm-northwind", crop: "peppers", predictedKg: 530, confidence: 0.84, harvestInDays: 12, surplusKg: 35 },
  { farmId: "farm-dune-line", crop: "dates", predictedKg: 2100, confidence: 0.91, harvestInDays: 21, surplusKg: 70 },
  { farmId: "farm-rawda-leaf", crop: "lettuce", predictedKg: 380, confidence: 0.76, harvestInDays: 5, surplusKg: 0 },
  { farmId: "farm-ghuwair-greens", crop: "tomato", predictedKg: 970, confidence: 0.8, harvestInDays: 14, surplusKg: 45 },
];

/* ------------------------------------------------------------------ */
/* Matches (hero farm's surplus of 320 kg = 120 + 80 + 120)             */
/* ------------------------------------------------------------------ */

export const matches: Match[] = [
  { id: "match-corniche", farmId: "farm-oasis-row", establishmentId: "est-corniche-table", crop: "tomato", kg: 120, distanceKm: 18, status: "suggested" },
  { id: "match-bayline", farmId: "farm-oasis-row", establishmentId: "est-bayline-hotel", crop: "tomato", kg: 80, distanceKm: 11, status: "suggested" },
  { id: "match-shared-plate", farmId: "farm-oasis-row", establishmentId: "est-shared-plate", crop: "tomato", kg: 120, distanceKm: 26, status: "suggested" },
];

/** Network-wide matches (other farms) — used for hero arcs in the "whole network" shot and impact projection. */
export const networkMatches: Match[] = [
  { id: "net-1", farmId: "farm-nakhla-bay", establishmentId: "est-souq-lane", crop: "cucumber", kg: 25, distanceKm: 49, status: "delivered" },
  { id: "net-2", farmId: "farm-nakhla-bay", establishmentId: "est-shared-plate", crop: "cucumber", kg: 60, distanceKm: 58, status: "in_transit" },
  { id: "net-3", farmId: "farm-thakhira-shore", establishmentId: "est-seafront-grand", crop: "lettuce", kg: 55, distanceKm: 47, status: "accepted" },
  { id: "net-4", farmId: "farm-northwind", establishmentId: "est-saffron-salt", crop: "peppers", kg: 35, distanceKm: 92, status: "delivered" },
  { id: "net-5", farmId: "farm-dune-line", establishmentId: "est-community-table", crop: "dates", kg: 70, distanceKm: 27, status: "delivered" },
  { id: "net-6", farmId: "farm-ghuwair-greens", establishmentId: "est-harbour-lane", crop: "tomato", kg: 45, distanceKm: 82, status: "suggested" },
];

/* ------------------------------------------------------------------ */
/* Hero farm — sensor series & forecast curve                          */
/* ------------------------------------------------------------------ */

/** Deterministic pseudo-noise so server and client render identically. */
function noise(i: number, seed: number) {
  const x = Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453;
  return x - Math.floor(x) - 0.5; // -0.5 … 0.5
}

/**
 * 60 minutes of readings for a sensor at 1-minute resolution.
 * Moisture dips slowly (irrigation cycle at t≈40), temps drift with the sun.
 */
export function makeSensorSeries(sensorId: string, minutes = 60, seed = 1): SensorReading[] {
  const out: SensorReading[] = [];
  for (let t = 0; t < minutes; t++) {
    const irrigated = t >= 40 ? Math.min(1, (t - 40) / 4) : 0;
    out.push({
      sensorId,
      t,
      soilMoisture: +(31 - t * 0.12 + irrigated * 7 + noise(t, seed) * 0.8).toFixed(1),
      soilTempC: +(24.2 + t * 0.03 + noise(t, seed + 1) * 0.3).toFixed(1),
      airTempC: +(29.5 + t * 0.05 + noise(t, seed + 2) * 0.4).toFixed(1),
      humidity: +(48 - t * 0.08 + irrigated * 3 + noise(t, seed + 3) * 1.2).toFixed(1),
      ec: +(1.8 + t * 0.002 + noise(t, seed + 4) * 0.05).toFixed(2),
    });
  }
  return out;
}

export const heroSensorSeries: SensorReading[] = makeSensorSeries("FS-0412", 60, 4);

/** Healthy ranges for tomatoes — used to colour readings in the Sensors tab. */
export const sensorRanges = {
  soilMoisture: { min: 25, max: 40, unit: "%", label: "Soil moisture" },
  soilTempC: { min: 18, max: 28, unit: "°C", label: "Soil temp" },
  airTempC: { min: 18, max: 34, unit: "°C", label: "Air temp" },
  humidity: { min: 40, max: 70, unit: "%", label: "Humidity" },
  ec: { min: 1.5, max: 2.5, unit: "dS/m", label: "EC" },
} as const;

/**
 * Cumulative yield forecast for the hero farm over the next 21 days.
 * Committed contracts cover 920 kg; predicted total is 1,240 kg → 320 kg surplus.
 * Surplus begins on SURPLUS_START_DAY, where predicted crosses committed.
 */
export const heroForecastCurve: ForecastPoint[] = Array.from({ length: 22 }, (_, day) => {
  // logistic ramp centred on harvest day 9
  const L = (d: number) => 1 / (1 + Math.exp(-(d - 9) / 2.2));
  const p = (1240 * L(day)) / L(21); // normalised so day 21 = 1,240 kg
  const spread = 0.13 * p * (1 - day / 40);
  const committed = 920 / (1 + Math.exp(-(day - 8) / 2.6));
  return {
    day,
    predictedKg: Math.round(p),
    lowKg: Math.round(p - spread),
    highKg: Math.round(p + spread),
    committedKg: Math.round(Math.min(920, committed)),
  };
});

export const SURPLUS_START_DAY = heroForecastCurve.find((d) => d.predictedKg - d.committedKg > 40)?.day ?? 9;

/** Forecast as it looked before the latest sensor update (used by demoScript step "forecast updates"). */
export const heroForecastBefore: YieldForecast = {
  farmId: "farm-oasis-row",
  crop: "tomato",
  predictedKg: 1080,
  confidence: 0.81,
  harvestInDays: 10,
  surplusKg: 160,
};

/* ------------------------------------------------------------------ */
/* Dashboard demo — initial state & scripted walkthrough               */
/* ------------------------------------------------------------------ */

export type DemoTab = "today" | "details";
export type SensorStatus = "online" | "syncing" | "offline";

export type AttentionItem = {
  id: string;
  tone: "surplus" | "shortage" | "healthy" | "info";
  title: string;
  detail: string;
};

export const initialAttention: AttentionItem[] = [
  { id: "att-irrigation", tone: "info", title: "Irrigation cycle due in 40 min", detail: "Soil moisture trending down in bed 3." },
  { id: "att-heat", tone: "healthy", title: "Heat stress risk low", detail: "Air temp within range for tomatoes today." },
];

/* ------------------------------------------------------------------ */
/* Batch grading demo (all values are SAMPLE DATA)                     */
/* ------------------------------------------------------------------ */

export type GradeId = "fresh" | "imperfect" | "processing" | "unsafe";

export type Grade = {
  id: GradeId;
  name: string;
  /** why produce lands in this grade, in plain words */
  why: string;
  /** what the buyer uses it for */
  use: string;
  kg: number;
  /** null = no buyer (removed for safety) */
  buyer: { name: string; kind: string; km: number } | null;
  /** sample price, QAR per kg */
  qarPerKg: number;
};

/** One batch of tomatoes checked by the Farmore module. Fictional names, sample values. */
export const demoBatch = {
  id: "T-014",
  crop: "tomato" as Crop,
  kg: 180,
  farmId: HERO_FARM_ID,
  arrivedAt: "09:40",
  /** plain-language results, with the measured value kept small */
  results: [
    { key: "size", label: "Size", plain: "Medium, mixed", value: "61 mm" },
    { key: "weight", label: "Weight", plain: "180 kg", value: "118 g each" },
    { key: "firmness", label: "Firmness", plain: "Some soft, for cooking", value: "7.8 N" },
    { key: "brix", label: "Sweetness", plain: "High", value: "Brix 5.4" },
    { key: "looks", label: "Looks", plain: "Minor blemishes", value: "41% of fruit" },
  ],
  /** raw module readings for the Details tab */
  raw: [
    { label: "Batch weight", value: "180.2 kg" },
    { label: "Fruit counted", value: "1,527" },
    { label: "Diameter", value: "48–76 mm (avg 61)" },
    { label: "Firmness", value: "4.1–11.6 N (avg 7.8)" },
    { label: "Brix", value: "4.6–6.1 °Bx (avg 5.4)" },
    { label: "Surface blemishes", value: "41% of fruit" },
    { label: "Rot or mould", value: "8% of fruit" },
  ],
  grades: [
    { id: "fresh", name: "Fresh market", why: "Top looks and top quality", use: "salads and display", kg: 55, buyer: { name: "Corniche Table", kind: "Restaurant", km: 18 }, qarPerKg: 6 },
    { id: "imperfect", name: "Imperfect but good", why: "Cosmetic flaws, full nutrition", use: "cooking", kg: 70, buyer: { name: "Bayline Hotel kitchen", kind: "Hotel kitchen", km: 11 }, qarPerKg: 4 },
    { id: "processing", name: "Processing", why: "Soft or overripe, still safe", use: "sauces and purées", kg: 40, buyer: { name: "Gulf Pantry Foods", kind: "Processor", km: 24 }, qarPerKg: 2 },
    { id: "unsafe", name: "Not safe", why: "Removed for safety", use: "", kg: 15, buyer: null, qarPerKg: 0 },
  ] as Grade[],
};

export const sellableGrades = demoBatch.grades.filter((g) => g.buyer !== null);
export const sellableKg = sellableGrades.reduce((s, g) => s + g.kg, 0); // 165

/**
 * Steps the dashboard's "Play walkthrough" follows. `target` is a DOM id the
 * demo highlights (cursor/ring) while `caption` is shown as a one-line caption.
 * `atMs` is the time from Play to fire the step.
 */
export type DemoAction =
  | { type: "selectTab"; tab: DemoTab }
  | { type: "setSensorStatus"; status: SensorStatus }
  | { type: "streamReadings"; untilT: number }
  | { type: "updateForecast"; forecast: YieldForecast }
  | { type: "surplusDetected"; kg: number }
  | { type: "suggestMatches"; matchIds: string[] }
  | { type: "acceptMatch"; matchId: string }
  | { type: "advanceMatch"; matchId: string; status: MatchStatus };

export type DemoStep = {
  id: string;
  atMs: number;
  target: string;
  caption: string;
  action: DemoAction;
};

export const demoScript: DemoStep[] = [
  { id: "s1", atMs: 0, target: "demo-sensor-status", caption: "The Farmore module at Oasis Row Farm checks in.", action: { type: "setSensorStatus", status: "syncing" } },
  { id: "s2", atMs: 1800, target: "demo-card-crop", caption: "The soil was getting dry. After watering, it's moist again.", action: { type: "streamReadings", untilT: 59 } },
  { id: "s3", atMs: 5200, target: "demo-card-harvest", caption: "Expected harvest rises to 1,240 kg.", action: { type: "updateForecast", forecast: forecasts[0] } },
  { id: "s4", atMs: 7400, target: "demo-card-extra", caption: "That's 320 kg more than is already sold.", action: { type: "surplusDetected", kg: 320 } },
  { id: "s5", atMs: 9400, target: "demo-card-extra", caption: "Farmore finds kitchens nearby that are short on tomatoes.", action: { type: "suggestMatches", matchIds: ["match-corniche", "match-bayline", "match-shared-plate"] } },
  { id: "s6", atMs: 11400, target: "demo-sell", caption: "One tap: 120 kg sold to Corniche Table.", action: { type: "acceptMatch", matchId: "match-corniche" } },
  { id: "s7", atMs: 13400, target: "demo-extra-status", caption: "Picked up and on the road.", action: { type: "advanceMatch", matchId: "match-corniche", status: "in_transit" } },
  { id: "s8", atMs: 15200, target: "demo-extra-status", caption: "Delivered. 120 kg sold instead of wasted.", action: { type: "advanceMatch", matchId: "match-corniche", status: "delivered" } },
  { id: "s9", atMs: 17200, target: "demo-donate", caption: "Another 120 kg goes to Shared Plate Food Bank as a donation.", action: { type: "acceptMatch", matchId: "match-shared-plate" } },
];

/** "Today" in the demo (fixed, so the page renders the same everywhere). Sample data. */
export const DEMO_TODAY = new Date(Date.UTC(2026, 11, 7));

export type CropHealth = { level: "good" | "water" | "risk"; label: string; sentence: string };

/** Plain-language crop health from the latest soil reading (thresholds are demo values). */
export function cropHealth(r: Pick<SensorReading, "soilMoisture" | "soilTempC">): CropHealth {
  if (r.soilMoisture < 22) return { level: "risk", label: "At risk", sentence: "Soil is very dry. Water today." };
  if (r.soilMoisture < 29) return { level: "water", label: "Needs water", sentence: "Soil is dry." };
  return { level: "good", label: "Good", sentence: "Soil is moist. Temperature is fine." };
}


/* ------------------------------------------------------------------ */
/* Impact — pilot projection (simulated)                               */
/* ------------------------------------------------------------------ */

const allMatches = [...matches, ...networkMatches];

/** Simulated pilot projection. Must always be shown under a "Pilot projection" label. */
export const pilotProjection = {
  label: "Pilot projection · sample data",
  kgRescued: allMatches.reduce((s, m) => s + m.kg, 0), // 610
  kitchensSupplied: new Set(allMatches.map((m) => m.establishmentId)).size,
  compostReturnedKg: 180, // simulated phase-3 estimate
  farmsConnected: farms.length,
} as const;

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

export const farmById = (id: string) => farms.find((f) => f.id === id)!;
export const establishmentById = (id: string) => establishments.find((e) => e.id === id)!;
export const forecastByFarm = (id: string) => forecasts.find((f) => f.farmId === id)!;
export const heroFarm = farmById(HERO_FARM_ID);
export const heroForecast = forecastByFarm(HERO_FARM_ID);

/* ------------------------------------------------------------------ */
/* Per-farm helpers (hero map, demo farm switcher, charts)             */
/* ------------------------------------------------------------------ */

/** Short on-page label for anything computed from this file. */
export const SAMPLE_LABEL = "Sample data";

/** Crops in the order the hero filter chips show them. */
export const cropOrder: Crop[] = ["tomato", "cucumber", "lettuce", "peppers", "dates"];

/** Sensor link status per farm (simulated). Farms not listed are online. */
const farmSensorStatusMap: Partial<Record<string, SensorStatus>> = { "farm-rawda-leaf": "syncing" };
export const farmSensorStatus = (farmId: string): SensorStatus => farmSensorStatusMap[farmId] ?? "online";

/** Sensor readings for any farm (deterministic). */
export function sensorSeriesFor(farmId: string): SensorReading[] {
  if (farmId === HERO_FARM_ID) return heroSensorSeries;
  const i = farms.findIndex((f) => f.id === farmId);
  return makeSensorSeries(farmById(farmId).sensorId, 60, 11 + i * 3);
}

/** 21-day cumulative forecast curve for any farm, shaped like the hero farm's. */
export function forecastCurveFor(farmId: string): ForecastPoint[] {
  if (farmId === HERO_FARM_ID) return heroForecastCurve;
  const f = forecastByFarm(farmId);
  const committedTotal = f.predictedKg - f.surplusKg;
  const centre = Math.min(f.harvestInDays, 18);
  const L = (d: number) => 1 / (1 + Math.exp(-(d - centre) / 2.2));
  return Array.from({ length: 22 }, (_, day) => {
    const p = (f.predictedKg * L(day)) / L(21);
    const spread = (1 - f.confidence) * p * (1 - day / 40);
    const committed = committedTotal / (1 + Math.exp(-(day - (centre - 1)) / 2.6));
    return {
      day,
      predictedKg: Math.round(p),
      lowKg: Math.round(p - spread),
      highKg: Math.round(p + spread),
      committedKg: Math.round(Math.min(committedTotal, committed)),
    };
  });
}

/** First day predicted harvest clearly exceeds existing orders, for any farm. */
export function surplusStartDayFor(farmId: string): number {
  const c = forecastCurveFor(farmId);
  return c.find((d) => d.predictedKg - d.committedKg > Math.max(10, forecastByFarm(farmId).surplusKg * 0.12))?.day ?? 9;
}

/** The matches a farm starts with in the demo: the hero's suggestions, or that farm's network history. */
export function matchesForFarm(farmId: string): Match[] {
  return farmId === HERO_FARM_ID ? matches : networkMatches.filter((m) => m.farmId === farmId);
}

/** Total kg each crop is short across all sample establishments. */
export function demandFor(crop: Crop): number {
  return establishments
    .flatMap((e) => e.shortages)
    .filter((s) => s.crop === crop)
    .reduce((sum, s) => sum + s.kgNeeded, 0);
}
