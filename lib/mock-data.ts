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

/** Forecast as it looked before the latest sensor update. */
export const heroForecastBefore: YieldForecast = {
  farmId: "farm-oasis-row",
  crop: "tomato",
  predictedKg: 1080,
  confidence: 0.81,
  harvestInDays: 10,
  surplusKg: 160,
};

/* ------------------------------------------------------------------ */
/* Live demo: a harvest day at the Al Khor hub (all sample data)       */
/* ------------------------------------------------------------------ */

/** Same strings as the shell's Grade type, kept here so lib/ has no UI imports. */
export type DemoGrade = "fresh" | "process" | "compost";

export const demoGradeLabel: Record<DemoGrade, string> = {
  fresh: "Fresh",
  process: "Processing",
  compost: "Compost",
};

export const DEMO_SAMPLE_CHIP = "Sample data";

/** The simulated day runs 06:00 to 12:00 in one-minute ticks. */
export const DEMO_HUB = {
  name: "Al Khor hub",
  station: "Station 02",
  startMinute: 6 * 60,
  totalTicks: 360,
} as const;

/** Contracted tomato volume for the hero farm's harvest; forecast above this is surplus. */
export const HERO_CONTRACTED_KG = 920;
export const HERO_FORECAST_KG = 1240;

/** Illustrative auction price per kg (QAR, estimate) the farm would otherwise get. */
export const AUCTION_PRICE_PER_KG: Record<Crop, number> = {
  tomato: 2.0,
  cucumber: 1.8,
  lettuce: 2.8,
  dates: 9.0,
  peppers: 3.5,
};

/** Field nodes streaming in the demo. The first is the hero farm. */
export const demoNodeFarmIds = [HERO_FARM_ID, "farm-nakhla-bay", "farm-thakhira-shore", "farm-ghuwair-greens"] as const;

export type DemoDestinationKind = "buyer" | "processor" | "food_bank" | "compost";

export type DemoDestination = {
  id: string;
  name: string;
  area: string;
  kind: DemoDestinationKind;
  /** Crop the buyer asked for; null accepts any crop of an accepted grade. */
  crop: Crop | null;
  accepts: DemoGrade[];
  /** Open need in kg (estimate); null means no cap. */
  needKg: number | null;
  /** Price paid to the farm, QAR per kg (estimate). */
  pricePerKg: number;
  /** Short label on the secondary route button. */
  actionLabel: string;
  deadline?: string;
};

export const demoDestinations: DemoDestination[] = [
  { id: "dest-corniche", name: "Corniche Table", area: "West Bay", kind: "buyer", crop: "tomato", accepts: ["fresh"], needKg: 120, pricePerKg: 3.4, actionLabel: "Send to Corniche Table" },
  { id: "dest-bayline", name: "Bayline Hotel", area: "Lusail", kind: "buyer", crop: "tomato", accepts: ["fresh"], needKg: 80, pricePerKg: 3.3, actionLabel: "Send to Bayline Hotel", deadline: "Thursday" },
  { id: "dest-harbour", name: "Harbour Lane Grill", area: "Al Wakrah", kind: "buyer", crop: "tomato", accepts: ["fresh"], needKg: 45, pricePerKg: 3.2, actionLabel: "Send to Harbour Lane Grill" },
  { id: "dest-souq", name: "Souq Lane Café", area: "Msheireb", kind: "buyer", crop: "cucumber", accepts: ["fresh"], needKg: 25, pricePerKg: 2.7, actionLabel: "Send to Souq Lane Café" },
  { id: "dest-seafront", name: "Seafront Grand Hotel", area: "West Bay", kind: "buyer", crop: "lettuce", accepts: ["fresh"], needKg: 55, pricePerKg: 4.1, actionLabel: "Send to Seafront Grand" },
  { id: "dest-doha-sauce", name: "Doha Sauce Co.", area: "Industrial Area", kind: "processor", crop: "tomato", accepts: ["fresh", "process"], needKg: 100, pricePerKg: 2.4, actionLabel: "Send to processor" },
  { id: "dest-shared-plate", name: "Shared Plate Food Bank", area: "Industrial Area", kind: "food_bank", crop: null, accepts: ["fresh", "process"], needKg: 200, pricePerKg: 0, actionLabel: "Send to food bank" },
  { id: "dest-compost", name: "Compost partner", area: "Al Khor", kind: "compost", crop: null, accepts: ["compost"], needKg: null, pricePerKg: 0, actionLabel: "Send to compost partner" },
];

export type DemoBatchSpec = {
  id: string;
  farmId: string;
  crop: Crop;
  kg: number;
  grade: DemoGrade;
  /** Tick (minutes after 06:00) the batch reaches the station. */
  arriveTick: number;
  brix: number; // °Brix
  firmnessN: number; // newtons
  sizeMm: number; // mm
  /** Destination ids; the first is the best match. */
  options: string[];
};

/** Seven batches; the four from the hero farm add up to its 320 kg surplus. */
export const demoBatches: DemoBatchSpec[] = [
  { id: "A-2101", farmId: "farm-oasis-row", crop: "tomato", kg: 120, grade: "fresh", arriveTick: 55, brix: 5.2, firmnessN: 7.4, sizeMm: 58, options: ["dest-corniche", "dest-doha-sauce", "dest-shared-plate"] },
  { id: "A-2102", farmId: "farm-oasis-row", crop: "tomato", kg: 80, grade: "fresh", arriveTick: 105, brix: 5.0, firmnessN: 7.1, sizeMm: 56, options: ["dest-bayline", "dest-doha-sauce", "dest-shared-plate"] },
  { id: "A-2103", farmId: "farm-ghuwair-greens", crop: "tomato", kg: 45, grade: "fresh", arriveTick: 150, brix: 4.9, firmnessN: 6.8, sizeMm: 55, options: ["dest-harbour", "dest-doha-sauce", "dest-shared-plate"] },
  { id: "A-2104", farmId: "farm-nakhla-bay", crop: "cucumber", kg: 25, grade: "fresh", arriveTick: 185, brix: 3.1, firmnessN: 8.6, sizeMm: 38, options: ["dest-souq", "dest-shared-plate"] },
  { id: "A-2105", farmId: "farm-oasis-row", crop: "tomato", kg: 70, grade: "process", arriveTick: 220, brix: 6.1, firmnessN: 3.4, sizeMm: 52, options: ["dest-doha-sauce", "dest-shared-plate"] },
  { id: "A-2106", farmId: "farm-thakhira-shore", crop: "lettuce", kg: 55, grade: "fresh", arriveTick: 255, brix: 2.4, firmnessN: 4.2, sizeMm: 140, options: ["dest-seafront", "dest-shared-plate"] },
  { id: "A-2107", farmId: "farm-oasis-row", crop: "tomato", kg: 50, grade: "compost", arriveTick: 295, brix: 3.6, firmnessN: 1.2, sizeMm: 47, options: ["dest-compost"] },
];

export const demoDestinationById = (id: string) => demoDestinations.find((d) => d.id === id)!;
export const demoBatchById = (id: string) => demoBatches.find((b) => b.id === id)!;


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
