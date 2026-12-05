"use client";

import type { Dispatch } from "react";
import { Button, Chip } from "@/components/shell";
import { cropLabel, establishmentById, farmById, matchStatusLabel, type Match } from "@/lib/mock-data";
import {
  STATUS_ORDER,
  isDonation,
  matchDetail,
  matchTitle,
  splitCandidate,
  surplusBreakdown,
  type DemoReducerAction,
  type DemoState,
} from "./state";

function Stepper({ status }: { status: Match["status"] }) {
  const cur = STATUS_ORDER.indexOf(status);
  return (
    <ol className="flex items-center gap-1.5" aria-label="Delivery status">
      {STATUS_ORDER.map((s, i) => (
        <li
          key={s}
          aria-current={i === cur ? "step" : undefined}
          className={`flex items-center gap-1.5 text-xs ${i <= cur ? "font-medium text-ink" : "text-ink-muted"}`}
        >
          <span
            aria-hidden="true"
            className={`size-2.5 rounded-full border ${
              i < cur ? "border-primary bg-primary" : i === cur ? "border-primary bg-primary ring-2 ring-primary/30" : "border-line bg-white"
            }`}
          />
          {matchStatusLabel[s]}
          <span className="sr-only">{i < cur ? " (done)" : i === cur ? " (current)" : ""}</span>
          {i < STATUS_ORDER.length - 1 ? <span aria-hidden="true" className={`h-px w-3 ${i < cur ? "bg-primary" : "bg-line"}`} /> : null}
        </li>
      ))}
    </ol>
  );
}

export function MarketplacePanel({
  state,
  dispatch,
}: {
  state: DemoState;
  dispatch: Dispatch<DemoReducerAction>;
}) {
  const b = surplusBreakdown(state);
  const { matches, heldMatches } = state;

  if (!state.surplusDetected && matches.length === 0) {
    return (
      <div className="flex min-h-72 flex-col items-center justify-center gap-3 rounded-md border border-dashed border-line bg-white/50 p-6 text-center">
        <p className="font-display text-2xl text-ink">No surplus yet — waiting on the forecast</p>
        <p className="max-w-[44ch] text-sm text-ink-muted">
          Once the yield forecast finds more {cropLabel[farmById(state.farmId).crop].plural} than existing orders, matching kitchens show up here.
        </p>
        <Button size="sm" onClick={() => dispatch({ type: "runForecast" })}>Run forecast now</Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-ink">Kitchens short on your surplus</h3>
        <Chip tone="surplus" dot>{b.open} kg open surplus</Chip>
      </div>

      {matches.length === 0 ? (
        <p className="rounded-md border border-dashed border-line bg-white/50 p-4 text-sm text-ink-muted">
          No open suggestions. Release held surplus below or re-run the forecast with Reset.
        </p>
      ) : (
        <ul id="demo-match-list" className="flex flex-col gap-2">
          {matches.map((m) => {
            const e = establishmentById(m.establishmentId);
            const donation = isDonation(m);
            const open = m.status === "suggested";
            const canSplit = open && splitCandidate(state, m) !== null;
            const title = matchTitle(m);
            return (
              <li
                key={m.id}
                id={`demo-match-${m.id}`}
                className={`grid gap-2 rounded-md border bg-white p-3 md:grid-cols-[1fr_auto] md:items-center ${
                  m.status === "delivered" ? "border-primary" : "border-line"
                }`}
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium leading-snug text-ink">
                    {title}
                    {!donation ? <span className="font-normal text-ink-muted"> — {matchDetail(m)}</span> : null}
                    {donation ? <span className="ml-2 align-middle"><Chip tone="healthy">Donation</Chip></span> : null}
                  </p>
                  {donation ? <p className="text-xs text-ink-muted">{matchDetail(m)}</p> : null}
                  <div className="mt-1.5"><Stepper status={m.status} /></div>
                </div>
                {open ? (
                  <div className="flex flex-wrap gap-1.5">
                    <Button
                      id={`demo-accept-${m.id}`}
                      size="sm"
                      aria-label={`${donation ? "Donate" : "Accept"}: ${title}`}
                      onClick={() => dispatch({ type: "acceptMatch", matchId: m.id })}
                    >
                      {donation ? "Donate" : "Accept"}
                    </Button>
                    <Button variant="secondary" size="sm" aria-label={`Decline ${e.name}`} onClick={() => dispatch({ type: "decline", matchId: m.id })}>
                      Decline
                    </Button>
                    <Button variant="ghost" size="sm" aria-label={`Hold ${m.kg} kg for next week`} onClick={() => dispatch({ type: "hold", matchId: m.id })}>
                      Hold for next week
                    </Button>
                    <Button variant="ghost" size="sm" disabled={!canSplit} aria-label={`Split ${m.kg} kg between two buyers`} onClick={() => dispatch({ type: "split", matchId: m.id })}>
                      Split between two buyers
                    </Button>
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}

      {heldMatches.length > 0 ? (
        <section aria-label="Held for next week" className="rounded-md border border-accent bg-accent-soft px-3 py-2">
          <p className="text-sm font-semibold text-ink">Held for next week · {state.heldKg} kg</p>
          <ul className="mt-1 flex flex-col gap-1">
            {heldMatches.map((m) => (
              <li key={m.id} className="flex flex-wrap items-center justify-between gap-2 text-sm text-ink">
                <span>{m.kg} kg, was for {establishmentById(m.establishmentId).name}</span>
                <Button variant="secondary" size="sm" onClick={() => dispatch({ type: "release", matchId: m.id })}>
                  Release
                </Button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
