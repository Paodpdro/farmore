"use client";

import { StatusChip } from "@/components/shell";
import { METRICS, NODES, clockAt, fmt, readingFlag } from "./sim";
import type { DemoState } from "./state";

export function ReadingsLog({ state }: { state: DemoState }) {
  return (
    <section aria-labelledby="demo-readings-title" className="fm-card flex h-full min-h-0 flex-col" style={{ padding: "14px 16px" }} data-testid="demo-readings">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 id="demo-readings-title" className="m-0 text-base font-semibold leading-6 text-ink">
          Readings log
        </h3>
        <p className="fm-meta">Newest first · {fmt(state.readings.length)} readings</p>
      </div>
      <div
        className="mt-3 max-h-[60svh] min-h-0 flex-1 overflow-auto rounded-md border border-line"
        tabIndex={0}
        role="region"
        aria-label="Readings log, scrollable"
      >
        <table className="w-full min-w-[640px] border-collapse text-left" style={{ fontFamily: "var(--font-mono)", fontSize: 13 }}>
          <thead>
            <tr className="sticky top-0 bg-surface-200 text-xs text-ink-secondary">
              <th scope="col" className="h-9 px-3 font-medium">
                Time
              </th>
              <th scope="col" className="px-3 font-medium">
                Node
              </th>
              {METRICS.map((m) => (
                <th key={m.key} scope="col" className="px-3 text-right font-medium">
                  {m.short} {m.unit}
                </th>
              ))}
              <th scope="col" className="px-3 font-medium">
                State
              </th>
            </tr>
          </thead>
          <tbody>
            {state.readings.length === 0 ? (
              <tr>
                <td colSpan={8} className="h-12 px-3 text-ink-muted">
                  Readings appear here once the day runs
                </td>
              </tr>
            ) : (
              state.readings.map((r) => {
                const flag = readingFlag(r.values);
                return (
                  <tr key={r.id} className="h-8 border-t border-line">
                    <td className="px-3 text-ink-secondary">{clockAt(r.tick)}</td>
                    <td className="px-3 text-ink">{NODES[r.nodeIndex].id}</td>
                    {METRICS.map((m) => (
                      <td key={m.key} className="px-3 text-right tabular-nums text-ink">
                        {fmt(r.values[m.key], m.decimals)}
                      </td>
                    ))}
                    <td className="px-3">
                      {flag ? <StatusChip status="warning">{flag}</StatusChip> : <span className="text-ink-muted">OK</span>}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export function EventsLog({ state }: { state: DemoState }) {
  return (
    <section aria-labelledby="demo-events-title" className="fm-card flex h-full min-h-0 flex-col" style={{ padding: "14px 16px" }} data-testid="demo-events">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 id="demo-events-title" className="m-0 text-base font-semibold leading-6 text-ink">
          Actions and events
        </h3>
        <p className="fm-meta">Newest first</p>
      </div>
      <div className="mt-3 max-h-[60svh] min-h-0 flex-1 overflow-auto rounded-md border border-line" tabIndex={0} role="region" aria-label="Events log, scrollable">
        {state.events.length === 0 ? (
          <p className="m-0 p-3 text-sm text-ink-muted">Alerts, batches and your routing actions are listed here</p>
        ) : (
          <ol className="m-0 list-none p-0">
            {state.events.map((e) => (
              <li key={e.id} className="flex gap-3 border-t border-line px-3 py-2 first:border-t-0">
                <span className="fm-meta shrink-0 pt-0.5">{clockAt(e.tick)}</span>
                <span className="text-[13px] leading-5 text-ink">{e.text}</span>
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}
