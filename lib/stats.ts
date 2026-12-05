/**
 * Real, sourced figures for the "By the numbers" section: how much food Qatar loses and wastes.
 *
 * Every figure here was checked against the linked source (December 2026).
 * Do not add a number without a source. A missing figure stays `value: null`,
 * which the page renders as "[STAT — source needed]".
 *
 * Note: Qatar University (SESRI) and the Ministry of Municipality are running the
 * "Baseline Study to Estimate Food Loss and Waste in Qatar 2025" (Nov 2024 – Sep 2026),
 * covering farms, retail, food service and households. When it publishes, it is the
 * best source for the placeholders below.
 */

export type Source = { label: string; href: string };

export type Stat = {
  id: string;
  /** null = placeholder */
  value: number | null;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  caption: string;
  /** smaller second line under the caption */
  detail?: string;
  source: Source | null;
};

export const UNEP_2024: Source = {
  label: "UNEP Food Waste Index Report 2024: Qatar household estimate (p. 43; annex p. 190, high confidence)",
  href: "https://www.unep.org/resources/publication/food-waste-index-report-2024",
};

export const FAO_2011: Source = {
  label: "FAO (2011), Global food losses and food waste, Annex 4: fruits and vegetables, North Africa, West and Central Asia",
  href: "https://www.fao.org/4/mb060e/mb060e00.pdf",
};

export const SESRI_STUDY: Source = {
  label: "The Peninsula, 8 Apr 2026: QU and the Ministry of Municipality's national food loss and waste study",
  href: "https://thepeninsulaqatar.com/article/08/04/2026/qu-ministry-of-municipality-collaborate-on-national-study-on-food-loss-and-waste",
};

/** Household food waste in Qatar, tonnes per year (UNEP 2024). Baseline for the "what if" estimate. */
export const HOUSEHOLD_WASTE_T = 250_830;

export const wasteStats: Stat[] = [
  {
    id: "fv-tonnes",
    value: null,
    caption: "tonnes of fruit and vegetables lost or wasted in Qatar each year",
    source: null, // no published national figure yet (see SESRI study note above)
  },
  {
    id: "qar-lost",
    value: null,
    caption: "riyals (QAR) lost to food loss and waste each year",
    source: null,
  },
  {
    id: "per-person",
    value: 93,
    suffix: " kg",
    caption: "of food wasted per person each year, at home",
    detail: "250,830 tonnes a year across Qatar's households",
    source: UNEP_2024,
  },
  {
    id: "surplus-unsold",
    value: null,
    caption: "share of local farm surplus that goes unsold or unused",
    source: null,
  },
];

/**
 * Where fruit and vegetables are lost along the supply chain: % of what enters each stage.
 * FAO's regional estimate for North Africa, West and Central Asia (the region that includes Qatar).
 * FAO's stages differ slightly from farm → wholesale → retail → restaurants → households:
 * distribution covers wholesale and retail; consumption covers restaurants, hotels and homes.
 */
export const lossByStage = {
  source: FAO_2011,
  stages: [
    { stage: "On the farm", fao: "Agricultural production", pct: 17 },
    { stage: "After harvest", fao: "Postharvest handling and storage", pct: 10 },
    { stage: "Processing & packing", fao: "Processing and packaging", pct: 20 },
    { stage: "Wholesale & retail", fao: "Distribution", pct: 15 },
    { stage: "Restaurants, hotels & homes", fao: "Consumption", pct: 12 },
  ],
};
