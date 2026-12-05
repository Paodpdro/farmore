"use client";

import type { Dispatch, ReactNode } from "react";
import { Button, GradeChip, StatusChip } from "@/components/shell";
import { DEMO_HUB, cropLabel, demoBatchById, demoDestinationById, farmById, type DemoBatchSpec } from "@/lib/mock-data";
import { Rise } from "./ui";
import { clockAt, fmt } from "./sim";
import {
  bestMatch,
  canRoute,
  gradingStep,
  routeStage,
  stageLabel,
  type Action,
  type BatchState,
  type DemoState,
  type RouteStage,
} from "./state";

const STAGES: RouteStage[] = ["accepted", "in_transit", "delivered"];

function Cap(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function BatchCard({
  b,
  spec,
  state,
  dispatch,
  onRoute,
  reduced,
}: {
  b: BatchState;
  spec: DemoBatchSpec;
  state: DemoState;
  dispatch: Dispatch<Action>;
  onRoute: (batchId: string, destId: string) => void;
  reduced: boolean;
}) {
  const farm = farmById(spec.farmId);
  const stage = routeStage(b, state.tick);
  const dest = b.routedTo ? demoDestinationById(b.routedTo) : null;
  const bestId = !b.routedTo ? bestMatch(state, spec) : null;
  const best = bestId ? demoDestinationById(bestId) : null;
  const step = gradingStep(state, b);
  const grading = step < 5;
  const alternatives = spec.options.filter((id) => id !== bestId);

  return (
    <Rise reduced={reduced}>
      <article
        id={`batch-${spec.id}`}
        tabIndex={-1}
        aria-label={`Batch ${spec.id}, ${cropLabel[spec.crop].singular}, ${fmt(spec.kg)} kg`}
        className="fm-card fm-batch outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus)]"
        style={{ maxWidth: "none", background: dest && stage !== "delivered" ? "var(--brand-tint)" : undefined }}
        data-testid={`demo-batch-${spec.id}`}
        data-routed={dest ? "true" : "false"}
      >
        <div className="fm-batch-head">
          <div className="min-w-0">
            <p className="fm-meta">
              {spec.id} · {DEMO_HUB.station} · {clockAt(b.arrivedTick)}
            </p>
            <h4 className="fm-batch-title">
              {Cap(cropLabel[spec.crop].singular)}, {fmt(spec.kg)} kg
            </h4>
            <p className="fm-caption">
              {farm.name}, {farm.area}
            </p>
          </div>
          {step >= 4 ? <GradeChip grade={spec.grade} /> : <StatusChip status="plain">Grading</StatusChip>}
        </div>

        <dl className="fm-batch-metrics">
          <div>
            <dt>Brix</dt>
            <dd>{step >= 2 ? `${spec.brix.toFixed(1)}°` : "-"}</dd>
          </div>
          <div>
            <dt>Firmness</dt>
            <dd>{step >= 3 ? `${spec.firmnessN.toFixed(1)} N` : "-"}</dd>
          </div>
          <div>
            <dt>Size</dt>
            <dd>{step >= 1 ? `${fmt(spec.sizeMm)} mm` : "-"}</dd>
          </div>
          <div>
            <dt>Weight</dt>
            <dd>{step >= 0 ? `${fmt(spec.kg)} kg` : "-"}</dd>
          </div>
        </dl>

        {dest && stage ? (
          <div className="border-t border-line pt-4">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <span className="fm-caption">{b.routedBy === "auto" ? "Auto-routed to" : "Routed to"}</span>
                <strong className="block truncate text-sm font-medium">{dest.name}</strong>
              </div>
              <StatusChip status={stage === "delivered" ? "ok" : "neutral"}>{stageLabel[stage]}</StatusChip>
            </div>
            <ol className="m-0 mt-3 flex list-none gap-3 p-0 fm-meta" aria-label="Route progress">
              {STAGES.map((s) => (
                <li key={s} aria-current={s === stage ? "step" : undefined} style={{ color: STAGES.indexOf(s) <= STAGES.indexOf(stage) ? "var(--ink)" : undefined }}>
                  {stageLabel[s]}
                </li>
              ))}
            </ol>
            <p className="fm-meta mt-2" style={{ color: "var(--ink-secondary)" }}>
              {dest.pricePerKg > 0 ? `Farm earns QAR ${fmt(dest.pricePerKg * spec.kg)} (estimate)` : dest.kind === "compost" ? "Returns to farms as compost" : "Donation, no payment"}
            </p>
            {stage === "accepted" && state.phase !== "complete" ? (
              <div className="mt-3">
                <Button size="sm" variant="ghost" onClick={() => dispatch({ type: "unroute", batchId: spec.id })}>
                  Undo route
                </Button>
              </div>
            ) : null}
          </div>
        ) : (
          <>
            <div className="fm-batch-match" style={{ flexWrap: "wrap" }}>
              {best ? (
                <>
                  <div className="min-w-0">
                    <span className="fm-caption">Best match</span>
                    <strong>
                      {best.name}{" "}
                      {best.pricePerKg > 0 ? (
                        <span className="fm-readout" style={{ color: "var(--ink-secondary)" }}>
                          QAR {best.pricePerKg.toFixed(2)}/kg
                        </span>
                      ) : null}
                    </strong>
                  </div>
                  <Button variant="primary" disabled={grading} title={grading ? "The station is still grading this batch" : undefined} onClick={() => onRoute(spec.id, best.id)} data-testid={`demo-route-${spec.id}`}>
                    Route {fmt(spec.kg)} kg to {best.name}
                  </Button>
                </>
              ) : (
                <p className="fm-caption m-0">{grading ? "Grading: the best match appears when the grade is final" : "No open buyer need fits this batch, choose another destination"}</p>
              )}
            </div>
            {alternatives.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {alternatives.map((id) => {
                  const d = demoDestinationById(id);
                  const check = canRoute(state, spec.id, id);
                  return (
                    <Button
                      key={id}
                      size="sm"
                      disabled={!check.ok}
                      title={check.ok ? undefined : check.reason}
                      onClick={() => onRoute(spec.id, id)}
                      data-testid={`demo-route-${spec.id}-${id}`}
                    >
                      {d.actionLabel}
                    </Button>
                  );
                })}
              </div>
            ) : null}
          </>
        )}
      </article>
    </Rise>
  );
}

export function BatchQueue({
  state,
  dispatch,
  onRoute,
  reduced,
  top,
}: {
  state: DemoState;
  dispatch: Dispatch<Action>;
  onRoute: (batchId: string, destId: string) => void;
  reduced: boolean;
  /** Slot above the cards, used for the open shortage alert. */
  top?: ReactNode;
}) {
  const waiting = state.batches.filter((b) => !b.routedTo);
  const handled = state.batches.filter((b) => b.routedTo);
  const ordered = [...waiting, ...handled];
  return (
    <section aria-labelledby="demo-station-title" className="flex h-full min-h-0 flex-col gap-3" data-testid="demo-station">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h3 id="demo-station-title" className="m-0 text-base font-semibold leading-6 text-ink">
          At the station
          <span className="fm-caption inline font-normal" style={{ marginLeft: 12 }}>Each batch is a suggestion until you route it</span>
        </h3>
        <p className="fm-meta" style={{ color: "var(--ink-secondary)" }} data-testid="demo-queue-count">
          {waiting.length} waiting · {handled.length} routed
        </p>
      </div>
      {top}
      <div className="min-h-0 flex-1 overflow-auto" tabIndex={0} role="region" aria-label="Batches at the station, scrollable">
        {ordered.length === 0 ? (
          <div className="rounded-lg bg-surface-200 p-4">
            <p className="m-0 text-sm text-ink-secondary">
              {state.phase === "idle" ? "Run the day: the first batch reaches the station at 06:55" : "The next batch reaches the station soon"}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 pb-1 md:grid-cols-2">
            {ordered.map((b) => (
              <BatchCard key={b.id} b={b} spec={demoBatchById(b.id)} state={state} dispatch={dispatch} onRoute={onRoute} reduced={reduced} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
