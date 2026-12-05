/**
 * Farmore design tokens for JS-only contexts (Three.js materials, SVG/Recharts props).
 *
 * Source: the Farmore design system (Desktop/Famore/Design system/tokens.css), copied
 * as-is to app/styles/farmore-tokens.css. app/globals.css maps the same values onto
 * Tailwind utilities; in TSX use those classes. Never hardcode a hex value elsewhere.
 *
 * Roles (from the system):
 *   field green = the one accent: primary action, selection, the key figure
 *   leaf / sprout green = illustration, route lines, chart series 2
 *   lime = the spark (a few percent of a screen); here also surplus on the map
 *   warning (amber) = shortage · danger (red) = loss, rejected, out of range
 *   grades: fresh (green), processing (tomato), compost (soil brown), always with their word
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
} as const;

/**
 * Scene palette: hero map and 3D illustration only (land, sea, sunlight). Not for UI.
 * Mirrored as --scene-* in app/globals.css.
 */
export const scene = {
  sand: "#E9DFC7",
  sandDeep: "#D9CBA6",
  sea: "#CFE0DC",
  seaDeep: "#A9CDC2",
  /** warm haze and sunlight in the 3D hero */
  haze: "#F6E6C4",
} as const;

/**
 * Names used by the 3D scenes and SVG drawings, mapped onto the system above.
 * (Kept so the scenes read from one place; values all come from brand / light / scene.)
 */
export const colors = {
  bg: light.surface0,
  bgDeep: light.surface200,
  white: brand.chalk,
  ink: light.ink,
  inkMuted: light.inkMuted,
  line: light.lineStrong,
  primary: brand.fieldGreen,
  primaryDeep: brand.fieldGreen,
  primarySoft: light.brandTint,
  forest: brand.fieldGreen,
  forestCard: brand.leafGreen,
  accent: brand.lime,
  accentSoft: scene.haze,
  alert: light.warning,
  alertSoft: light.warningTint,
  sand: scene.sand,
  sandDeep: scene.sandDeep,
  sea: scene.sea,
  seaDeep: scene.seaDeep,
} as const;

/** Semantic aliases: use these when the meaning matters. */
export const semantic = {
  surplus: brand.lime,
  shortage: light.warning,
  shortageSoft: light.warningTint,
  loss: light.danger,
  flow: brand.sproutGreen,
  healthy: brand.fieldGreen,
  healthySoft: light.brandTint,
} as const;

/** CSS variables set by next/font in app/layout.tsx. */
export const fonts = {
  sans: "var(--font-sans)", // Figtree: everything
  mono: "var(--font-mono)", // IBM Plex Mono: measurements, IDs, sources only
} as const;

/** 4px grid (px), the system's space-1 … space-10. */
export const space = {
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  4.5: 20,
  5: 24,
  6: 32,
  6.5: 40,
  7: 48,
  8: 64,
  8.5: 80,
  9: 96,
  10: 128,
} as const;

export const radii = { sm: 6, md: 10, lg: 16, xl: 20, pill: 999 } as const;

export const layout = {
  maxWidth: 1200,
  navHeight: 64,
  sectionPadY: { mobile: 80, desktop: 112 },
} as const;

export const motion = {
  /** One easing curve for everything. */
  ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
  /** Durations in seconds: feedback, menus, entrances. */
  fast: 0.15,
  menu: 0.2,
  base: 0.4,
  /** Entrances fade and rise 8px. */
  reveal: { y: 8, duration: 0.4, stagger: 0.06 },
  slow: 0.6,
} as const;

export type ColorToken = keyof typeof colors;
