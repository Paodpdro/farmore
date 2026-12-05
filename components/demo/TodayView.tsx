"use client";

import type { Dispatch, ReactNode } from "react";
import { ArrowRight, Check, Layers, Scale, Send } from "lucide-react";
import { Chip } from "@/components/shell";
import { SAMPLE_LABEL, cropLabel, demoBatch, farmById, sellableKg, type GradeId } from "@/lib/mock-data";
import { earnedQar, reached, savedKg, type DemoReducerAction, type DemoState } from "./state";

const kg = (n: number) => n.toLocaleString("en-US");

/** Grade colours: greens for sale, amber for processing (surplus role), grey for removed. */
export const GRADE_FILL: Record<GradeId, string> = {
  fresh: "bg-primary",
  imperfect: "bg-primary/55",
  processing: "bg-surplus",
  unsafe: "bg-ink-muted/35",
};

function Card({ id, title, children, className = "" }: { id: string; title: string; children: ReactNode; className?: string }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={`rounded-lg border border-line bg-white p-5 shadow-sm lg:p-4 ${className}`}>
      <h3 id={`${id}-title`} className="text-sm font-medium uppercase tracking-[0.12em] text-ink-muted">
        {title}
      </h3>
      {children}
    </section>
  );
}

function Action({ id, onClick, icon, children, className = "" }: { id: string; onClick: () => void; icon: ReactNode; children: ReactNode; className?: string }) {
  return (
    <button
      id={id}
      type="button"
      onClick={onClick}
      className={`flex min-h-12 items-center justify-center gap-2 rounded-md bg-primary px-4 text-lg font-medium text-white transition-colors hover:bg-primary-deep ${className}`}
    >
      {icon}
      {children}
    </button>
  );
}

/**
 * One screen: the batch, what the module found, the grades with their buyers, and what was saved.
 * Phones: one column. Desktop: three columns, so the whole app fits in one viewport.
 */
export function TodayView({ state, dispatch }: { state: DemoState; dispatch: Dispatch<DemoReducerAction> }) {
  const b = demoBatch;
  const crop = cropLabel[b.crop].plural;
  const farm = farmById(b.farmId);
  const measured = reached(state, "measured");
  const graded = reached(state, "graded");
  const saved = savedKg(state);

  return (
    <div className="grid gap-3 lg:grid-cols-[0.75fr_1.05fr_1.3fr] lg:items-start">
      {/* column 1 on desktop: the batch and the key number (on phones these sit first and last) */}
      <div className="contents lg:flex lg:flex-col lg:gap-3">
        <Card id="demo-batch" title="In the module">
          {reached(state, "arrived") ? (
            <>
              <p className="mt-1.5 font-display text-3xl leading-tight text-ink">Batch {b.id}</p>
              <p className="mt-0.5 text-lg text-ink">
                <span className="capitalize">{crop}</span> · {kg(b.kg)} kg
              </p>
              <p className="text-base text-ink-muted">
                {b.arrivedAt} · from {farm.name}
              </p>

            </>
          ) : (
            <p className="mt-2 text-xl text-ink-muted">Waiting for the next batch…</p>
          )}
        </Card>

        <section
          id="demo-saved"
          aria-labelledby="demo-saved-title"
          className="order-last rounded-lg border border-primary/30 bg-primary-tint p-5 lg:order-none lg:p-4"
        >
          <div className="flex items-center justify-between gap-2">
            <h3 id="demo-saved-title" className="text-sm font-medium uppercase tracking-[0.12em] text-primary-deep">
              Saved from waste
            </h3>
            <Chip tone="neutral" className="lg:hidden">
              {SAMPLE_LABEL}
            </Chip>
          </div>
          <p className="mt-2 font-display text-5xl leading-none text-ink" aria-live="polite">
            {kg(saved)} <span className="text-2xl">of {kg(b.kg)} kg</span>
          </p>
          <p className="mt-2 text-lg leading-snug text-ink-muted">
            {!graded ? "Sold by grade, not thrown out." : saved < sellableKg ? `${kg(sellableKg - saved)} kg ready to send.` : "All safe produce placed."}
          </p>
          {graded ? (
            <p className="mt-2 border-t border-primary/20 pt-2 text-lg text-ink">
              Earned <span className="font-medium tabular-nums">QAR {kg(earnedQar(state))}</span>
            </p>
          ) : null}
        </section>
      </div>

      {/* column 2: what the module found */}
      <Card id="demo-results" title="Module results">
        {measured ? (
          <>
            <dl className="mt-1 divide-y divide-line">
              {b.results.map((r) => (
                <div key={r.key} className="flex items-baseline justify-between gap-3 py-2 lg:py-1">
                  <dt className="text-lg text-ink-muted">{r.label}</dt>
                  <dd className="text-right leading-snug">
                    <span className="text-lg font-medium text-ink">{r.plain}</span>
                    <span className="ml-1.5 text-sm text-ink-muted">({r.value})</span>
                  </dd>
                </div>
              ))}
            </dl>
            <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => dispatch({ type: "selectTab", tab: "details" })}
                className="inline-flex min-h-12 items-center gap-1.5 rounded-sm text-lg font-medium text-primary underline-offset-4 hover:underline"
              >
                Details <ArrowRight size={18} strokeWidth={1.5} aria-hidden="true" />
              </button>
              <span className="text-sm text-ink-muted">Camera + CNN · sensors</span>
            </div>

          </>
        ) : (
          <>
            <p className="mt-2 text-lg text-ink-muted">Results appear once the batch is measured.</p>
            {reached(state, "arrived") ? (
              <Action id="demo-measure" className="mt-3 w-full" onClick={() => dispatch({ type: "measure" })} icon={<Scale size={20} strokeWidth={1.5} aria-hidden="true" />}>
                Measure batch
              </Action>
            ) : null}
          </>
        )}
      </Card>

      {/* column 3: grades and buyers */}
      <Card id="demo-grades" title="Grades and buyers">
        {graded ? (
          <>
            <div className="mt-2.5 flex h-4 overflow-hidden rounded-sm" role="img" aria-label={b.grades.map((g) => `${g.name} ${g.kg} kg`).join(", ")}>
              {b.grades.map((g) => (
                <div key={g.id} className={GRADE_FILL[g.id]} style={{ width: `${(g.kg / b.kg) * 100}%` }} />
              ))}
            </div>
            <ul className="mt-2 divide-y divide-line">
              {b.grades.map((g) => {
                const sent = state.sent.includes(g.id);
                return (
                  <li key={g.id} className="flex items-center justify-between gap-3 py-2.5 lg:py-2">
                    <div className="min-w-0">
                      <p className="flex items-center gap-2 text-lg font-medium leading-snug text-ink">
                        <span aria-hidden="true" className={`size-3 shrink-0 rounded-sm ${GRADE_FILL[g.id]}`} />
                        {g.name}
                        <span className="font-display text-xl font-normal tabular-nums">{g.kg} kg</span>
                      </p>
                      <p className="text-base leading-snug text-ink-muted">
                        {g.buyer ? `To ${g.buyer.name}` : `${g.why}. No buyer.`}
                      </p>
                    </div>
                    {g.buyer ? (
                      sent ? (
                        <span className="inline-flex min-h-12 shrink-0 items-center gap-1.5 rounded-md bg-primary-tint px-3 text-base font-medium text-primary-deep">
                          <Check size={18} strokeWidth={1.5} aria-hidden="true" /> Sent
                        </span>
                      ) : (
                        <Action
                          id={`demo-send-${g.id}`}
                          className="shrink-0"
                          onClick={() => dispatch({ type: "send", grade: g.id })}
                          icon={<Send size={18} strokeWidth={1.5} aria-hidden="true" />}
                        >
                          <span aria-hidden="true">Send {g.kg} kg</span>
                          <span className="sr-only">
                            Send {g.kg} kg to {g.buyer.name}
                          </span>
                        </Action>
                      )
                    ) : null}
                  </li>
                );
              })}
            </ul>
          </>
        ) : (
          <>
            <p className="mt-2 text-lg text-ink-muted">Grades appear after measuring.</p>
            {measured ? (
              <Action id="demo-grade" className="mt-3 w-full" onClick={() => dispatch({ type: "grade" })} icon={<Layers size={20} strokeWidth={1.5} aria-hidden="true" />}>
                Sort into grades
              </Action>
            ) : null}
          </>
        )}
      </Card>
    </div>
  );
}
