/**
 * Farmore design tokens — the single source of truth.
 *
 * Roles are fixed everywhere (map, dashboard, charts, phases):
 *   surplus  = accent  (harvest amber)
 *   shortage = alert   (terracotta)
 *   healthy / flow = primary (field green)
 *
 * The same values are mirrored as Tailwind theme tokens in app/globals.css
 * (`bg-bg`, `text-ink`, `bg-primary`, `text-accent`, `bg-sand`, … ).
 * In TSX use the Tailwind classes; in JS-only contexts (Three.js, SVG charts,
 * Recharts props) import `colors` from here. Never hardcode a hex value.
 */

export const colors = {
  bg: "#F6F4EC", // warm off-white page background
  bgDeep: "#EEEADC", // slightly darker band for alternating sections
  ink: "#12261C", // deep forest — primary text
  inkMuted: "#4A5A50", // secondary text (AA on bg)
  line: "#D8D3C2", // hairlines, card borders
  primary: "#2F6B3F", // field green — brand, CTAs, healthy, flow
  primaryDeep: "#1F4A2B", // hover / pressed
  primarySoft: "#DCE8D5", // sage — tints, cards
  accent: "#E0A33A", // harvest amber — surplus, highlights
  accentSoft: "#F6E6C4",
  alert: "#C4573A", // terracotta — shortage
  alertSoft: "#F3DCD3",
  sand: "#E9DFC7", // map land / desert
  sandDeep: "#D9CBA6", // land extrusion sides
  sea: "#CFE0DC", // map water
  onInk: "#F6F4EC", // text on ink (dark) sections
  onInkMuted: "#B9C4BC", // secondary text on ink
  white: "#FFFFFF",
} as const;

/** Semantic aliases — use these when the meaning matters. */
export const semantic = {
  surplus: colors.accent,
  surplusSoft: colors.accentSoft,
  shortage: colors.alert,
  shortageSoft: colors.alertSoft,
  flow: colors.primary,
  healthy: colors.primary,
  healthySoft: colors.primarySoft,
} as const;

/** CSS variables set by next/font in app/layout.tsx. */
export const fonts = {
  display: "var(--font-display)", // Fraunces — headlines, italic for emphasis
  sans: "var(--font-sans)", // Inter — UI / body
  mono: "var(--font-mono)", // JetBrains Mono — sensor readouts only
} as const;

/** 4px base scale (px). Tailwind's default spacing scale matches this. */
export const space = {
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  6: 24,
  8: 32,
  12: 48,
  16: 64,
  24: 96,
  32: 128,
} as const;

export const radii = { sm: 8, md: 14, lg: 22, pill: 999 } as const;

export const layout = {
  maxWidth: 1200, // content column
  navHeight: 64,
  sectionPadY: { mobile: 72, desktop: 128 },
} as const;

export const motion = {
  /** Scroll-reveal: subtle fade + 12px rise, staggered. */
  reveal: { y: 12, duration: 0.6, stagger: 0.08 },
  ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
  fast: 0.2,
  base: 0.4,
  slow: 0.8,
} as const;

export type ColorToken = keyof typeof colors;
