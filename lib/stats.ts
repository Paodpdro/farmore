/**
 * Real, sourced figures about Qatar's food system for the "By the numbers" section.
 *
 * Every figure here was checked against the linked page (December 2026).
 * Do not add a number without a source. If one is missing, use a
 * `placeholder: true` entry, which the page renders as "[STAT — source needed]".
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
  source: Source | null;
};

const PENINSULA_2026: Source = {
  label: "The Peninsula, 2 Jan 2026, citing the Ministry of Municipality's 2025 Achievements Report",
  href: "https://thepeninsulaqatar.com/article/02/01/2026/local-vegetable-output-hits-75000-tonnes-in-2025",
};

const QNA_2025: Source = {
  label: "Qatar News Agency, 25 Aug 2025, citing the Ministry of Municipality's Food Security Department",
  href: "https://qna.org.qa/en/news/news-details?id=qatars-food-security-significant-efforts-in-local-production-expansion-pivotal-role-for-private-sector-1&date=25/08/2025",
};

const UNEP_2024: Source = {
  label: "UNEP Food Waste Index Report 2024 (Qatar household estimate, p. 43 and annex)",
  href: "https://www.unep.org/resources/publication/food-waste-index-report-2024",
};

export const qatarStats: Stat[] = [
  {
    id: "farms",
    value: 950,
    caption: "productive farms supplied Qatar's markets in 2025",
    source: PENINSULA_2026,
  },
  {
    id: "veg-output",
    value: 75000,
    suffix: " t",
    caption: "of vegetables grown locally in 2025",
    source: PENINSULA_2026,
  },
  {
    id: "waste",
    value: 93,
    suffix: " kg",
    caption: "of food wasted per person, per year, at home",
    source: UNEP_2024,
  },
  {
    id: "imports",
    value: null,
    caption: "share of all food Qatar imports",
    source: null, // no current official figure found; do not guess
  },
];

/** Vegetable self-sufficiency: share of vegetables eaten in Qatar that are grown there. */
export const vegSelfSufficiency = {
  current: { year: 2024, pct: 39 },
  target: { year: 2030, pct: 55 },
  source: QNA_2025,
};
