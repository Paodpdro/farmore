import { createElement, type ReactNode, type ButtonHTMLAttributes, type AnchorHTMLAttributes } from "react";

/* ---------- Section ---------- */

const sectionTone = {
  default: "bg-bg text-ink",
  /** very light green: alternates with default down the page */
  tint: "bg-primary-tint text-ink",
  deep: "bg-bg-deep text-ink",
  sage: "bg-primary-soft text-ink",
  /** full deep green with light text: one or two key sections only */
  forest: "bg-forest text-on-ink",
  ink: "bg-ink text-on-ink",
} as const;

export function Section({
  id,
  tone = "default",
  className = "",
  children,
  "aria-labelledby": labelledBy,
  pad = "py-[72px] md:py-32",
}: {
  id?: string;
  tone?: keyof typeof sectionTone;
  className?: string;
  /** vertical padding (and any layout) classes for the outer <section> */
  pad?: string;
  children?: ReactNode;
  "aria-labelledby"?: string;
}) {
  return (
    <section id={id} aria-labelledby={labelledBy} className={`${sectionTone[tone]} ${pad}`}>
      <div className={`mx-auto w-full max-w-[1200px] px-5 md:px-8 ${className}`}>{children}</div>
    </section>
  );
}

/* ---------- Eyebrow ---------- */

export function Eyebrow({
  children,
  number,
  className = "",
  tone = "default",
}: {
  children: ReactNode;
  number?: string;
  className?: string;
  tone?: "default" | "onDark";
}) {
  const onDark = tone === "onDark";
  return (
    <p
      className={`flex items-center gap-3 font-sans text-xs font-medium uppercase tracking-[0.18em] ${
        onDark ? "text-on-ink-muted" : "text-ink-muted"
      } ${className}`}
    >
      {number ? (
        <>
          <span className={`tabular-nums ${onDark ? "text-accent" : "text-primary"}`}>{number}</span>
          <span aria-hidden="true" className={`h-px w-6 ${onDark ? "bg-white/30" : "bg-line"}`} />
        </>
      ) : null}
      <span>{children}</span>
    </p>
  );
}

/* ---------- Heading ---------- */

const headingSize = {
  xl: "text-[clamp(2.75rem,6vw,5.5rem)] leading-[1.02] tracking-[-0.025em]",
  lg: "text-[clamp(2.25rem,4.5vw,3.75rem)] leading-[1.06] tracking-[-0.02em]",
  md: "text-[clamp(1.5rem,2.4vw,2rem)] leading-[1.15] tracking-[-0.01em]",
} as const;

function escapeRe(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function Heading({
  as = "h2",
  size = "lg",
  children,
  text,
  emphasis,
  id,
  className = "",
  tone = "default",
}: {
  as?: "h1" | "h2" | "h3";
  size?: "xl" | "lg" | "md";
  children?: ReactNode;
  text?: string;
  emphasis?: string | string[];
  id?: string;
  className?: string;
  tone?: "default" | "onDark";
}) {
  const emClass = `italic font-normal ${tone === "onDark" ? "text-accent-soft" : "text-primary"}`;
  let content: ReactNode = children;

  if (text !== undefined) {
    const phrases = (Array.isArray(emphasis) ? emphasis : emphasis ? [emphasis] : [])
      .filter(Boolean)
      .sort((a, b) => b.length - a.length);
    if (phrases.length === 0) {
      content = text;
    } else {
      const parts = text.split(new RegExp(`(${phrases.map(escapeRe).join("|")})`));
      content = parts.map((part, i) =>
        i % 2 === 1 ? (
          <em key={i} className={emClass}>
            {part}
          </em>
        ) : (
          part
        ),
      );
    }
  }

  return createElement(
    as,
    {
      id,
      className: `font-display font-medium text-balance ${headingSize[size]} ${
        tone === "onDark" ? "text-on-ink" : "text-ink"
      } ${className}`,
    },
    content,
  );
}

/* ---------- Lede ---------- */

export function Lede({
  children,
  className = "",
  tone = "default",
}: {
  children: ReactNode;
  className?: string;
  tone?: "default" | "onDark";
}) {
  return (
    <p className={`max-w-[56ch] text-lg leading-relaxed ${tone === "onDark" ? "text-on-ink-muted" : "text-ink-muted"} ${className}`}>
      {children}
    </p>
  );
}

/* ---------- Card ---------- */

const cardTone = {
  plain: "border-line bg-white/70 shadow-sm",
  /** raised surface on a deep-green section */
  forest: "border-forest-line bg-forest-card text-on-ink",
  sage: "border-transparent bg-primary-soft",
  sand: "border-transparent bg-sand",
  placeholder: "border-dashed border-ink-muted/40 bg-transparent text-ink-muted",
  /** Emphasised card: the one thing in a group that is real / primary. */
  feature: "border-primary/30 bg-primary-soft",
  /** Light, outlined card: for ideas and visions, not shipped work. */
  outline: "border-dashed border-primary/35 bg-transparent",
} as const;

export function Card({
  as = "div",
  tone = "plain",
  className = "",
  children,
}: {
  as?: "div" | "article" | "li" | "section" | "figure";
  tone?: keyof typeof cardTone;
  className?: string;
  children?: ReactNode;
}) {
  return createElement(
    as,
    { className: `rounded-lg border p-6 md:p-8 ${cardTone[tone]} ${className}` },
    children,
  );
}

/* ---------- Button ---------- */

const buttonVariant = {
  primary: "bg-primary text-white hover:bg-primary-deep border border-transparent",
  secondary: "border border-ink text-ink hover:bg-ink hover:text-white",
  ghost: "border border-transparent text-ink hover:underline underline-offset-4",
} as const;
const buttonSize = {
  sm: "h-9 px-4 text-sm",
  md: "h-11 px-6 text-sm",
  lg: "h-14 px-8 text-base",
} as const;

type ButtonOwn = {
  variant?: keyof typeof buttonVariant;
  size?: keyof typeof buttonSize;
  icon?: ReactNode;
};
export type ButtonProps =
  | (ButtonOwn & { href: string } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href">)
  | (ButtonOwn & { href?: undefined } & ButtonHTMLAttributes<HTMLButtonElement>);

export function Button(props: ButtonProps) {
  const { variant = "primary", size = "md", icon, className = "", children, ...rest } = props;
  const cls = `inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-sans font-medium transition-colors focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-60 ${buttonVariant[variant]} ${buttonSize[size]} ${className}`;
  const inner = (
    <>
      {children}
      {icon ? <span aria-hidden="true" className="inline-flex">{icon}</span> : null}
    </>
  );
  if ("href" in rest && rest.href !== undefined) {
    const anchorProps = rest as AnchorHTMLAttributes<HTMLAnchorElement>;
    return (
      <a {...anchorProps} className={cls}>
        {inner}
      </a>
    );
  }
  const buttonProps = rest as ButtonHTMLAttributes<HTMLButtonElement>;
  return (
    <button type="button" {...buttonProps} className={cls}>
      {inner}
    </button>
  );
}

/* ---------- Chip ---------- */

const chipTone = {
  neutral: { box: "bg-white/70 text-ink-muted border border-line", dot: "bg-ink-muted" },
  healthy: { box: "bg-primary-soft text-primary-deep", dot: "bg-primary" },
  surplus: { box: "bg-accent-soft text-ink", dot: "bg-accent" },
  shortage: { box: "bg-alert-soft text-alert", dot: "bg-alert" },
  info: { box: "bg-sea text-ink", dot: "bg-ink-muted" },
} as const;

export function Chip({
  tone = "neutral",
  children,
  className = "",
  dot = false,
}: {
  tone?: keyof typeof chipTone;
  children: ReactNode;
  className?: string;
  dot?: boolean;
}) {
  const t = chipTone[tone];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-sans text-xs font-medium ${t.box} ${className}`}
    >
      {dot ? <span aria-hidden="true" className={`size-1.5 rounded-full ${t.dot}`} /> : null}
      {children}
    </span>
  );
}

/* ---------- ChapterNumber ---------- */

const chapterTone = {
  default: "text-primary/30",
  strong: "text-primary",
  medium: "text-primary/60",
  faint: "text-primary/25",
} as const;

export function ChapterNumber({
  n,
  tone = "default",
  className = "",
}: {
  n: number | string;
  tone?: keyof typeof chapterTone;
  className?: string;
}) {
  const label = typeof n === "number" ? String(n).padStart(2, "0") : n;
  return (
    <span
      aria-hidden="true"
      className={`block font-display text-5xl font-light leading-none tabular-nums md:text-6xl ${chapterTone[tone]} ${className}`}
    >
      {label}
    </span>
  );
}
