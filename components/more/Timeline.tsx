import type { ReactNode } from "react";

export type TimelineItem = { when: string; title: string; detail?: ReactNode; tbc?: boolean };

/** Compact horizontal timeline: hairline, a dot per step, mono date. Stacks on mobile. */
export function Timeline({ items, label }: { items: TimelineItem[]; label: string }) {
  return (
    <ol aria-label={label} className="grid list-none gap-6 p-0 md:grid-flow-col md:auto-cols-fr md:gap-5">
      {items.map((it) => (
        <li key={it.title} className="relative border-t border-line-strong pt-4">
          <span aria-hidden="true" className="absolute -top-[5px] left-0 size-[9px] rounded-full bg-brand-text" />
          <p className="fm-meta">
            {it.when}
            {it.tbc ? " (to be confirmed)" : ""}
          </p>
          <p className="mt-1 text-[15px] font-medium leading-6 text-ink">{it.title}</p>
          {it.detail ? <p className="mt-1 text-sm leading-5 text-ink-secondary">{it.detail}</p> : null}
        </li>
      ))}
    </ol>
  );
}
