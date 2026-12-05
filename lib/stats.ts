/**
 * Real, sourced figures for "By the numbers".
 *
 * Every figure comes ONLY from the team's sources file
 * ("Nestle NextGen Founders Hackathon.md", section 12). No outside figures.
 * A missing figure stays `value: null` and renders as "[STAT — source needed]".
 * A source with no URL in the file has `href: null` and renders "[source link needed]".
 */

export type Source = { label: string; href: string | null };

export type Stat = {
  id: string;
  /** null = placeholder */
  value: number | null;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  caption: string;
  /** "loss" values are drawn in terracotta */
  tone?: "loss" | "plain";
  source: Source | null;
};

/** Sources file #2. No URL given in the file. */
export const MOM_2023: Source = {
  label: "Ministry of Municipality, Agricultural Sector: الفاقد الزراعي وأسبابه (Awaad, Jan 2023)",
  href: null,
};

/** Sources file #1 (preprint, not peer-reviewed; authors are Ministry researchers). */
export const JANA_2025: Source = {
  label: "Jana et al. (2025), Sustainable Crop Production in Qatar: A Systemic Review of Tomato Production. Preprints.org",
  href: "https://doi.org/10.20944/preprints202504.0332.v1",
};

/** Sources file #3. */
export const MAHASEEL_SPECS: Source = {
  label: "Mahaseel, Technical Specifications for Local Vegetables",
  href: "https://mahaseel.qa",
};

/** Sources file #4: SDG 12.3.1 crop loss by crop type, Qatar Open Data / PSA (portal link). */
export const SDG_1231: Source = {
  label: "SDG Indicator 12.3.1 — Crop Loss by Crop Type, Qatar Open Data / PSA",
  href: "https://www.data.gov.qa",
};

export const wasteStats: Stat[] = [
  { id: "veg-loss", value: 18, suffix: "%", caption: "of Qatar's vegetables are lost. The global rate is 14%.", tone: "loss", source: MOM_2023 },
  { id: "qar-lost", value: 16.6, decimals: 1, prefix: "QAR ", suffix: "m", caption: "lost a year on tomatoes, cucumbers, zucchini and melons.", tone: "loss", source: MOM_2023 },
  { id: "ungraded", value: 60, suffix: "%", caption: "of tomatoes reach wholesale ungraded.", source: MOM_2023 },
  { id: "fresh-only", value: 100, suffix: "%", caption: "of local tomatoes are sold fresh, while processors import paste.", source: JANA_2025 },
];

/** Crop loss in tonnes, tomatoes + cucumbers + zucchini (SDG 12.3.1). */
export const lossTrend = {
  source: SDG_1231,
  years: [
    { year: 2016, t: 2193 },
    { year: 2017, t: 1765 },
    { year: 2018, t: 3013 },
    { year: 2019, t: 2972 },
    { year: 2020, t: 3209 },
    { year: 2021, t: 2963 },
  ],
};

/** Baselines for the "what if" estimate. */
export const RESCUE_BASE = {
  /** 2021 crop loss, three crops (SDG 12.3.1) */
  tonnes: 2963,
  tonnesSource: SDG_1231,
  /** yearly loss value, four crops, QAR (MoM 2023: 16,622 thousand QAR) */
  qar: 16_622_000,
  qarSource: MOM_2023,
};

/** Cosmetic rejection: what the grade looks at, and what it ignores (Mahaseel specs). */
export const gradeCriteria = {
  source: MAHASEEL_SPECS,
  checked: ["Diameter", "Length", "Weight", "Straightness", "Shine", "Colour"],
  ignored: ["Sugar", "Acidity", "Dry matter"],
};

/** Top reason tomato farmers give for not sorting: no price difference (33% of answers). */
export const noPriceDiff: Stat = {
  id: "no-price",
  value: 33,
  suffix: "%",
  caption: "of tomato farmers' answers: sorting earns no better price.",
  source: MOM_2023,
};

/** Sellable produce rejected on looks alone: not in the sources file. */
export const cosmeticRejected: Stat = {
  id: "cosmetic-t",
  value: null,
  caption: "tonnes of safe produce rejected on looks alone each year",
  source: null,
};
