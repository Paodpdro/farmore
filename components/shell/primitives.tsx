/**
 * Landing-page primitives built on the Farmore design system
 * (../design system/Farmore: README.md, tokens.css, components/bundle.css).
 *
 * Rules these enforce: Figtree 400/500 (600 only for card titles), sentence case,
 * no italic, no uppercase tracked labels, one accent (field green), radius-md
 * buttons, pills only for grade/status chips, colour always paired with a word.
 */
import { createElement, type ReactNode, type ButtonHTMLAttributes, type AnchorHTMLAttributes } from "react";

/* ---------- Section ---------- */

/**
 * Landing sections alternate surface-0 and surface-100, 80–128px apart.
 * `dark` uses the system's dark theme (data-theme="dark") for one brand moment.
 */
const sectionTone = {
  base: "bg-surface-0 text-ink",
  raised: "bg-surface-100 text-ink",
  dark: "bg-surface-0 text-ink",
} as const;

export function Section({
  id,
  tone = "base",
  className = "",
  children,
  "aria-labelledby": labelledBy,
}: {
  id?: string;
  tone?: keyof typeof sectionTone;
  className?: string;
  children?: ReactNode;
  "aria-labelledby"?: string;
}) {
  const dark = tone === "dark";
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      data-theme={dark ? "dark" : undefined}
      className={`${sectionTone[tone]} py-20 md:py-28`}
    >
      <div className={`mx-auto w-full max-w-[1200px] px-5 md:px-8 ${className}`}>{children}</div>
    </section>
  );
}

/* ---------- Kicker (replaces uppercase eyebrows) ---------- */

export function Kicker({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <p className={`text-sm font-medium leading-5 text-brand-text ${className}`}>{children}</p>;
}

/* ---------- Heading ---------- */

/** hero 64/68 (40 on mobile) · display 48/52 · h1 32/38 · h2 24/30. Weight 500, tracking only at 40px+. */
const headingSize = {
  hero: "text-[40px] leading-[44px] tracking-[-1px] md:text-[64px] md:leading-[68px] md:tracking-[-1.9px]",
  display: "text-[34px] leading-[40px] tracking-[-0.5px] md:text-[48px] md:leading-[52px] md:tracking-[-1px]",
  h1: "text-[26px] leading-[32px] md:text-[32px] md:leading-[38px] md:tracking-[-0.5px]",
  h2: "text-2xl leading-[30px]",
} as const;

function escapeRe(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * `emphasis` sets one phrase in brand-text colour (never italic). Use it at most
 * once per screen; most headings need none.
 */
export function Heading({
  as = "h2",
  size = "display",
  children,
  text,
  emphasis,
  id,
  className = "",
}: {
  as?: "h1" | "h2" | "h3";
  size?: keyof typeof headingSize;
  children?: ReactNode;
  text?: string;
  emphasis?: string | string[];
  id?: string;
  className?: string;
}) {
  let content: ReactNode = children;
  if (text !== undefined) {
    const phrases = (Array.isArray(emphasis) ? emphasis : emphasis ? [emphasis] : [])
      .filter(Boolean)
      .sort((a, b) => b.length - a.length);
    content =
      phrases.length === 0
        ? text
        : text.split(new RegExp(`(${phrases.map(escapeRe).join("|")})`)).map((part, i) =>
            i % 2 === 1 ? (
              <span key={i} className="text-brand-text">
                {part}
              </span>
            ) : (
              part
            ),
          );
  }
  return createElement(
    as,
    { id, className: `font-medium text-balance text-ink ${headingSize[size]} ${className}` },
    content,
  );
}

/* ---------- Lede ---------- */

/** body-lg 18/28 in ink-secondary, at most 36rem wide. */
export function Lede({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <p className={`max-w-[36rem] text-lg leading-7 text-ink-secondary ${className}`}>{children}</p>;
}

/* ---------- Card ---------- */

const cardTone = {
  plain: "border border-line bg-surface-100 shadow-[var(--shadow-1)]",
  well: "bg-surface-200",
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
  return createElement(as, { className: `rounded-lg p-5 md:p-6 ${cardTone[tone]} ${className}` }, children);
}

/* ---------- Button (fm-btn) ---------- */

const buttonVariant = {
  primary: "fm-btn fm-btn-primary",
  secondary: "fm-btn",
  ghost: "fm-btn fm-btn-ghost",
} as const;
const buttonSize = {
  sm: "fm-btn-sm",
  md: "",
  lg: "fm-btn-lg",
} as const;

type ButtonOwn = {
  variant?: keyof typeof buttonVariant;
  size?: keyof typeof buttonSize;
  /** Lucide-style 16px icon; placed before the label. */
  icon?: ReactNode;
};
export type ButtonProps =
  | (ButtonOwn & { href: string } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href">)
  | (ButtonOwn & { href?: undefined } & ButtonHTMLAttributes<HTMLButtonElement>);

export function Button(props: ButtonProps) {
  const { variant = "secondary", size = "md", icon, className = "", children, ...rest } = props;
  const cls = `${buttonVariant[variant]} ${buttonSize[size]} justify-center whitespace-nowrap no-underline ${className}`;
  const inner = (
    <>
      {icon ? (
        <span aria-hidden="true" className="inline-flex">
          {icon}
        </span>
      ) : null}
      {children}
    </>
  );
  if ("href" in rest && rest.href !== undefined) {
    return (
      <a {...(rest as AnchorHTMLAttributes<HTMLAnchorElement>)} className={cls}>
        {inner}
      </a>
    );
  }
  return (
    <button type="button" {...(rest as ButtonHTMLAttributes<HTMLButtonElement>)} className={cls}>
      {inner}
    </button>
  );
}

/* ---------- Chips (fm-chip) ---------- */

/** Grades: one batch, three good destinations. Never use these colours for anything else. */
export type Grade = "fresh" | "process" | "compost";
export const gradeLabel: Record<Grade, string> = { fresh: "Fresh", process: "Processing", compost: "Compost" };

export function GradeChip({ grade, children, className = "" }: { grade: Grade; children?: ReactNode; className?: string }) {
  return <span className={`fm-chip fm-chip-${grade} ${className}`}>{children ?? gradeLabel[grade]}</span>;
}

/** Status: a dot plus words. `plain` drops the dot for neutral tags (crop, farm). */
export type Status = "ok" | "warning" | "danger" | "neutral" | "plain";
const statusClass: Record<Status, string> = {
  ok: "fm-chip fm-chip-fresh",
  warning: "fm-chip fm-chip-warning",
  danger: "fm-chip fm-chip-danger",
  neutral: "fm-chip",
  plain: "fm-chip fm-chip-plain",
};
export function StatusChip({ status = "neutral", children, className = "" }: { status?: Status; children: ReactNode; className?: string }) {
  return <span className={`${statusClass[status]} ${className}`}>{children}</span>;
}

/* ---------- Readout (the signature) ---------- */

/** A station measurement in IBM Plex Mono with its unit, e.g. Brix 5.8°. Use only for measurements. */
export function Readout({ children, className = "", small = false }: { children: ReactNode; className?: string; small?: boolean }) {
  return <span className={`${small ? "fm-meta" : "fm-readout"} ${className}`}>{children}</span>;
}

/* ---------- StatTile (fm-stat) ---------- */

export function StatTile({
  label,
  value,
  unit,
  note,
  keyFigure = false,
  className = "",
}: {
  label: ReactNode;
  value: ReactNode;
  unit?: ReactNode;
  /** Change vs a named comparison, or the source. */
  note?: ReactNode;
  keyFigure?: boolean;
  className?: string;
}) {
  return (
    <div className={`fm-stat ${keyFigure ? "fm-stat-key" : ""} ${className}`}>
      <span className="fm-stat-label">{label}</span>
      <span className="fm-stat-value">
        {value}
        {unit ? <small>{unit}</small> : null}
      </span>
      {note ? <span className="fm-stat-delta">{note}</span> : null}
    </div>
  );
}

