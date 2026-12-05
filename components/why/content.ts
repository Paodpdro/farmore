/** Data for the "why it matters" section. Every figure carries its source. */

export const SOURCE_MOM = "Ministry of Municipality (MoM), 2023";

export const findings = [
  { label: "Lost a year on four crops", value: "QAR 16.6m", source: "MoM, 2023" },
  { label: "Tomatoes reaching wholesale ungraded", value: "60%", source: "MoM, 2023" },
  { label: "Qatari tomato sold fresh, while processors import paste", value: "Every", source: "Jana et al., 2025 (preprint)" },
] as const;

export const whatWeDo = [
  { title: "Monitor", line: "See your surplus days before harvest" },
  { title: "Grade", line: "Measure Brix, firmness, size and weight" },
  { title: "Route", line: "Send each batch to the buyer who needs it" },
] as const;

export type Crop = "tomato" | "cucumber" | "zucchini" | "melon";
export const cropOptions: { value: Crop; label: string }[] = [
  { value: "tomato", label: "Tomato" },
  { value: "cucumber", label: "Cucumber" },
  { value: "zucchini", label: "Zucchini" },
  { value: "melon", label: "Melon" },
];

/** Share of farmers (%) giving each reason for not sorting. null = not reported for that crop. */
export const sortingReasons: {
  id: string;
  label: string;
  accent?: boolean;
  pct: Record<Crop, number | null>;
}[] = [
  { id: "price", label: "No price difference for graded produce", accent: true, pct: { tomato: 33, cucumber: 34, zucchini: 30, melon: 25 } },
  { id: "monitor", label: "No system to monitor the crop in market", pct: { tomato: 33, cucumber: 14, zucchini: 20, melon: null } },
  { id: "labour", label: "No trained labour", pct: { tomato: 29, cucumber: 14, zucchini: 20, melon: 50 } },
  { id: "specs", label: "Market does not follow grade specs", pct: { tomato: 5, cucumber: 38, zucchini: 30, melon: 25 } },
];

export const mentorInsights = [
  { name: "Ghanim Alsulaiti", role: "Food security expert, opening talk", text: "Give people a ready plan, not another dashboard. Be the bridge to the farms." },
  { name: "Dr Sarah Namany", role: "Researcher, QEERI, Hamad Bin Khalifa University", text: "One hardware, one software, and a clear value for each side. Start with data from the sensor." },
  { name: "Dr S. Duygu Sever", role: "Visiting Assistant Professor, CMU-Q", text: "Find out what farmers actually do with their surplus before you design for it." },
  { name: "Asaad Al Hashmi", role: "Founder and CEO, Wady", text: "Food cost is the main problem for kitchens: best quality at the best price." },
  { name: "Almaz Ruslan", role: "Founder and CEO, Finspire", text: "Put the charge where the distribution is. Then close the loop: compost back to the farms." },
  { name: "Houssam Eddine Kassah Laouar", role: "Entrepreneurship mentor", text: "Farmers free, establishments pay a commission or subscription. You become a data platform." },
] as const;
