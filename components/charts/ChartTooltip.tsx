"use client";

import type { ReactNode } from "react";

/** Shared Recharts tooltip box: white card, hairline border. */
export function TooltipBox({ title, children }: { title?: ReactNode; children: ReactNode }) {
  return (
    <div className="rounded-sm border border-line bg-white px-3 py-2 text-sm text-ink shadow-md">
      {title ? <p className="font-medium">{title}</p> : null}
      <div className="text-ink-secondary">{children}</div>
    </div>
  );
}

/** Swatch + label row for legends and tooltips. */
export function Swatch({ className, children }: { className: string; children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span aria-hidden="true" className={`inline-block size-2.5 rounded-full ${className}`} />
      {children}
    </span>
  );
}
