/**
 * Farmore design tokens for JS-only contexts (Three.js materials, SVG/Recharts props).
 * Values mirror ../design system/Farmore/tokens.css (light theme). In TSX prefer the
 * Tailwind classes from app/globals.css (bg-surface-100, text-ink-secondary, …).
 *
 * Roles: field-green = the one accent (primary action, selection, the key figure);
 * leaf/sprout-green = illustration and route lines; lime = the spark, a few percent
 * of a screen; grades always come with their word.
 */

export const brand = {
  fieldGreen: "#035B07",
  leafGreen: "#3F8A06",
  sproutGreen: "#4FA103",
  lime: "#91D600",
  soil: "#060A05",
  chalk: "#FFFFFF",
} as const;

export const light = {
  surface0: "#F8F8F6",
  surface100: "#FFFFFF",
  surface200: "#F1F1EE",
  line: "rgba(26,27,24,0.10)",
  lineStrong: "#8B8D86",
  ink: "#1A1B18",
  inkSecondary: "#53554F",
  inkMuted: "#6B6D66",
  brandText: brand.fieldGreen,
  brandTint: "#E6EFDC",
  warning: "#8A5A00",
  warningTint: "#FDF3E1",
  danger: "#B42318",
  dangerTint: "#FDECEA",
  gradeFresh: brand.fieldGreen,
  gradeProcess: "#C2410C",
  gradeCompost: "#6B4A2B",
} as const;

export const dark = {
  surface0: "#121311",
  surface100: "#191A18",
  surface200: "#232422",
  ink: "#EDEDEA",
  inkSecondary: "#A3A59F",
  inkMuted: "#8D8F88",
  brandText: "#8FD14F",
  warning: "#F0A830",
  gradeFresh: "#8FD14F",
  gradeProcess: "#E0602F",
  gradeCompost: "#C79A6B",
} as const;

/** Neutral land/sea tones for 3D and map scenes (no colour washes; near-neutral with faint warmth). */
export const scene = {
  land: "#ECE9E0",
  landSide: "#D9D5C8",
  sea: "#F1F1EE",
  soil: "#B9A98C",
  soilDark: "#8E7E63",
  greenhouse: "#E9EEE6",
  metal: "#B8BAB4",
  plastic: "#F4F4F1",
} as const;

export const motion = {
  /** One easing curve for everything. */
  ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
  /** Durations in seconds: feedback, menus, entrances. */
  fast: 0.15,
  menu: 0.2,
  base: 0.4,
  /** Entrances fade and rise 8px, at most once per screen. */
  reveal: { y: 8, duration: 0.4, stagger: 0.06 },
  slow: 0.6,
} as const;

export const layout = { maxWidth: 1200, navHeight: 56 } as const;
