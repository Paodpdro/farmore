"use client";

import type { Dispatch } from "react";
import { ArrowLeft } from "lucide-react";
import { demoBatch } from "@/lib/mock-data";
import { GRADE_FILL } from "./TodayView";
import { reached, type DemoReducerAction, type DemoState } from "./state";

/** Raw module readings and how each grade is decided, for whoever wants them. */
export function DetailsView({ state, dispatch }: { state: DemoState; dispatch: Dispatch<DemoReducerAction> }) {
  const b = demoBatch;
  const measured = reached(state, "measured");

  return (
    <div className="grid gap-3 lg:grid-cols-2 lg:items-start">
      <button
        type="button"
        onClick={() => dispatch({ type: "selectTab", tab: "today" })}
        className="inline-flex min-h-12 items-center gap-1.5 justify-self-start rounded-sm text-lg font-medium text-primary underline-offset-4 hover:underline lg:hidden"
      >
        <ArrowLeft size={18} strokeWidth={1.5} aria-hidden="true" /> Back to today
      </button>

      <section aria-labelledby="demo-readings" className="rounded-lg border border-line bg-white p-5 shadow-sm lg:p-4">
        <h3 id="demo-readings" className="text-sm font-medium uppercase tracking-[0.12em] text-ink-muted">
          Batch {b.id} · module readings
        </h3>
        {measured ? (
          <dl className="mt-2 divide-y divide-line">
            {b.raw.map((r) => (
              <div key={r.label} className="flex items-baseline justify-between gap-3 py-2.5 lg:py-1">
                <dt className="text-lg text-ink">{r.label}</dt>
                <dd className="text-right font-mono text-base text-ink">{r.value}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <p className="mt-2 text-lg text-ink-muted">No readings yet. Measure the batch first.</p>
        )}
      </section>

      <section aria-labelledby="demo-rules" className="rounded-lg border border-line bg-white p-5 shadow-sm lg:p-4">
        <h3 id="demo-rules" className="text-sm font-medium uppercase tracking-[0.12em] text-ink-muted">
          How grades are decided
        </h3>
        <ul className="mt-3 space-y-3">
          {b.grades.map((g) => (
            <li key={g.id} className="flex gap-3">
              <span aria-hidden="true" className={`mt-1.5 size-3 shrink-0 rounded-sm ${GRADE_FILL[g.id]}`} />
              <span className="text-lg leading-snug text-ink">
                <span className="font-medium">{g.name}:</span> {g.why.toLowerCase()}
                {g.buyer ? `, for ${g.use}` : ""}.
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-4 border-t border-line pt-3 text-base text-ink-muted">Rot or mould is removed first, as a safety check. Everything else is graded by what it is good for.</p>
      </section>
    </div>
  );
}
