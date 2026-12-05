"use client";

import type { CSSProperties, Dispatch } from "react";
import { Button, StatusChip } from "@/components/shell";
import {
  HERO_CONTRACTED_KG,
  demoBatchById,
  demoDestinationById,
  demoDestinations,
  demoGradeLabel,
} from "@/lib/mock-data";
import { clockAt, fmt, forecastAt, readingAt } from "./sim";
import {
  SHORTAGE_DEST_ID,
  openAlerts,
  remainingKg,
  routeStage,
  routedKg,
  shortageFix,
  stageLabel,
  type Action,
  type DemoState,
  type RaisedAlert,
} from "./state";

const COLUMN: CSSProperties = { flexDirection: "column", alignItems: "stretch", gap: 8, padding: "12px 14px" };

function AlertCard({ a, state, dispatch, onRoute, onJump, row }: { a: RaisedAlert; state: DemoState; dispatch: Dispatch<Action>; onRoute: (batchId: string, destId: string) => void; onJump?: () => void; row?: boolean }) {
  if (a.kind === "ethylene") {
    const v = readingAt(0, a.tick).ethylene;
    return (
      <div className="fm-alert fm-alert-info" style={COLUMN} data-testid="demo-alert-ethylene">
        <div className="fm-alert-body">
          <p className="fm-alert-title">Ethylene rising in row 4: harvest 2 days earlier</p>
          <p className="fm-alert-text">
            Node FS-0412 read <span style={{ fontFamily: "var(--font-mono)" }}>{v.toFixed(2)} ppm</span> at {clockAt(a.tick)}
          </p>
        </div>
        <div>
          <Button size="sm" onClick={() => dispatch({ type: "ackAlert", alertId: a.id })}>
            Bring row 4 harvest forward
          </Button>
        </div>
      </div>
    );
  }
  if (a.kind === "surplus") {
    const mean = Math.round(forecastAt(a.tick).mean / 10) * 10;
    const surplus = mean - HERO_CONTRACTED_KG;
    return (
      <div className="fm-alert fm-alert-info" style={COLUMN} data-testid="demo-alert-surplus">
        <div className="fm-alert-body">
          <p className="fm-alert-title">Predicted surplus {fmt(surplus)} kg tomatoes vs contracts</p>
          <p className="fm-alert-text">
            Forecast <span style={{ fontFamily: "var(--font-mono)" }}>{fmt(mean)} kg</span> against {fmt(HERO_CONTRACTED_KG)} kg contracted
          </p>
        </div>
        <div>
          <Button size="sm" onClick={() => dispatch({ type: "ackAlert", alertId: a.id })}>
            Offer {fmt(surplus)} kg to buyers
          </Button>
        </div>
      </div>
    );
  }
  const dest = demoDestinationById(SHORTAGE_DEST_ID);
  const fix = shortageFix(state);
  const spec = fix ? demoBatchById(fix.batchId) : null;
  return (
    <div className="fm-alert" style={row ? { padding: "10px 14px", gap: 12, flexWrap: "wrap" } : COLUMN} data-testid="demo-alert-shortage">
      <div className="fm-alert-body">
        <p className="fm-alert-title">
          {dest.name} short {fmt(dest.needKg ?? 0)} kg tomatoes for {dest.deadline}
        </p>
        <p className="fm-alert-text">Fresh grade, delivery to {dest.area}</p>
      </div>
      <div>
        {onJump ? (
          <Button variant="primary" size="sm" onClick={onJump} data-testid="demo-shortage-jump">
            Open the station
          </Button>
        ) : fix && spec ? (
          <Button variant="primary" size="sm" onClick={() => onRoute(fix.batchId, fix.destId)} data-testid="demo-shortage-fix">
            Route {fmt(spec.kg)} kg ({spec.id}) to {dest.name}
          </Button>
        ) : (
          <Button size="sm" disabled title="No graded Fresh tomato batch that fits is waiting at the station yet" data-testid="demo-shortage-fix">
            Waiting for a matching batch
          </Button>
        )}
      </div>
    </div>
  );
}

export function AlertsPanel({
  state,
  dispatch,
  onRoute,
  onJump,
  mode,
}: {
  state: DemoState;
  dispatch: Dispatch<Action>;
  onRoute: (batchId: string, destId: string) => void;
  /** Sensing tab: shortage alerts jump to the Station tab. Station tab: they resolve in place. */
  onJump?: () => void;
  mode: "sensing" | "station";
}) {
  const open = openAlerts(state).filter((a) => (mode === "station" ? a.kind === "shortage" : true));
  if (mode === "station") {
    return (
      <div aria-live="polite" aria-relevant="additions text" data-testid="demo-alerts-station">
        {open.map((a) => (
          <AlertCard key={a.id} a={a} state={state} dispatch={dispatch} onRoute={onRoute} row />
        ))}
      </div>
    );
  }
  return (
    <section aria-labelledby={`demo-alerts-title-${mode}`} className="fm-card flex min-h-0 flex-col" style={{ padding: "12px 16px" }} data-testid={`demo-alerts-${mode}`}>
      <h3 id={`demo-alerts-title-${mode}`} tabIndex={-1} className="m-0 text-base font-semibold leading-6 text-ink outline-none">
        Needs your decision
      </h3>
      <div aria-live="polite" aria-relevant="additions text" className="mt-2 flex min-h-0 flex-1 flex-col gap-2 overflow-auto">
        {open.length === 0 ? (
          <p className="fm-caption">{state.phase === "idle" ? "Alerts appear here as readings and batches arrive" : "Nothing open right now"}</p>
        ) : (
          open.map((a) => <AlertCard key={a.id} a={a} state={state} dispatch={dispatch} onRoute={onRoute} onJump={mode === "sensing" && a.kind === "shortage" ? onJump : undefined} />)
        )}
      </div>
    </section>
  );
}

export function BuyerNeeds({ state, reduced }: { state: DemoState; reduced: boolean }) {
  const list = demoDestinations.filter((d) => d.kind !== "compost");
  return (
    <section aria-labelledby="demo-needs-title" className="fm-card flex h-full min-h-0 flex-col" style={{ padding: "14px 16px" }} data-testid="demo-needs">
      <h3 id="demo-needs-title" className="m-0 text-base font-semibold leading-6 text-ink">
        Buyer needs
      </h3>
      <p className="fm-caption mt-1">Sample data · open need in kg</p>
      <ul className="m-0 mt-3 flex min-h-0 flex-1 list-none flex-col gap-3 overflow-auto p-0">
        {list.map((d) => {
          const need = d.needKg ?? 0;
          const filled = routedKg(state, d.id);
          const left = remainingKg(state, d);
          const batchIds = state.batches.filter((b) => b.routedTo === d.id);
          const stage = batchIds.length ? routeStage(batchIds[0], state.tick) : null;
          const short = d.id === SHORTAGE_DEST_ID && state.alerts.some((a) => a.kind === "shortage") && left > 0;
          return (
            <li key={d.id} data-testid={`demo-need-${d.id}`}>
              <div className="flex items-baseline justify-between gap-3">
                <p className="m-0 min-w-0 truncate text-sm font-medium text-ink">{d.name}</p>
                <p className="fm-meta shrink-0" style={{ color: "var(--ink-secondary)" }}>
                  {fmt(filled)} / {fmt(need)} kg
                </p>
              </div>
              <div
                role="progressbar"
                aria-label={`${d.name} supply`}
                aria-valuemin={0}
                aria-valuemax={need}
                aria-valuenow={filled}
                aria-valuetext={`${fmt(filled)} of ${fmt(need)} kg`}
                className="mt-2 h-2 overflow-hidden rounded-sm bg-surface-200"
              >
                <div
                  className="h-full rounded-sm"
                  style={{ width: `${need ? (filled / need) * 100 : 0}%`, background: "var(--action)", transition: reduced ? "none" : "width 400ms cubic-bezier(0.22,1,0.36,1)" }}
                />
              </div>
              <p className="fm-meta mt-1 flex flex-wrap items-center gap-x-2">
                <span>
                  {d.crop ? d.crop : "any crop"} · {d.accepts.map((g) => demoGradeLabel[g]).join(", ")}
                </span>
                {short ? <StatusChip status="warning">Short for {d.deadline}</StatusChip> : null}
                {stage ? <span>{stageLabel[stage]}</span> : null}
              </p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
