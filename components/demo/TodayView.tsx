"use client";

import type { Dispatch } from "react";
import { ArrowRight, HandHeart, Store } from "lucide-react";
import {
  DEMO_TODAY,
  cropHealth,
  cropLabel,
  establishmentById,
  farmById,
  sensorSeriesFor,
  type Match,
} from "@/lib/mock-data";
import { isDonation, surplusBreakdown, type DemoReducerAction, type DemoState } from "./state";

const kg = (n: number) => n.toLocaleString("en-US");
const DOT = { good: "bg-primary", water: "bg-accent", risk: "bg-alert" } as const;
const STATUS_TEXT = { suggested: "Offered", accepted: "Confirmed", in_transit: "On the way", delivered: "Delivered" } as const;

function harvestDate(days: number) {
  const d = new Date(DEMO_TODAY.getTime() + days * 86_400_000);
  return d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
}

function Card({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="rounded-lg border border-line bg-white p-5 shadow-sm">
      <h3 id={`${id}-title`} className="text-sm font-medium uppercase tracking-[0.12em] text-ink-muted">
        {title}
      </h3>
      {children}
    </section>
  );
}

/** The one screen a farmer needs: crop health, expected harvest, and what to do with the extra. */
export function TodayView({ state, dispatch }: { state: DemoState; dispatch: Dispatch<DemoReducerAction> }) {
  const farm = farmById(state.farmId);
  const crop = cropLabel[farm.crop].plural;
  const series = sensorSeriesFor(state.farmId);
  const reading = series[Math.min(series.length - 1, state.sensorT)];
  const health = state.sensorStatus === "offline" ? null : cropHealth(reading);

  const f = state.forecast;
  const surplus = surplusBreakdown(state);
  const sold = Math.max(0, f.predictedKg - (state.surplusDetected ? f.surplusKg : 0));
  const extra = state.surplusDetected ? f.surplusKg : 0;

  const offers = state.matches.filter((m) => m.status === "suggested");
  const sale = offers.find((m) => !isDonation(m)) ?? null;
  const donation = offers.find((m) => isDonation(m)) ?? null;
  const committed = state.matches.filter((m) => m.status !== "suggested");

  return (
    <div className="space-y-4">
      {/* 1. Your crop */}
      <Card id="demo-card-crop" title="Your crop">
        <p className="mt-2 font-display text-3xl capitalize leading-tight text-ink">{crop}</p>
        {health ? (
          <p className="mt-3 flex items-center gap-2.5 text-xl font-medium text-ink">
            <span aria-hidden="true" className={`size-3 rounded-full ${DOT[health.level]}`} />
            {health.label}
          </p>
        ) : (
          <p className="mt-3 text-xl text-ink-muted">Waiting for the field sensor…</p>
        )}
        <p className="mt-1 text-lg text-ink-muted">{health ? health.sentence : "It reports every minute."}</p>
        <button
          type="button"
          onClick={() => dispatch({ type: "selectTab", tab: "details" })}
          className="mt-3 inline-flex min-h-12 items-center gap-1.5 rounded-sm text-lg font-medium text-primary underline-offset-4 hover:underline"
        >
          Details <ArrowRight size={18} strokeWidth={1.5} aria-hidden="true" />
        </button>
      </Card>

      {/* 2. Expected harvest */}
      <Card id="demo-card-harvest" title="Expected harvest">
        <p className="mt-2 font-display text-5xl leading-none text-ink">
          {kg(f.predictedKg)} <span className="text-2xl">kg</span>
        </p>
        <p className="mt-2 text-lg text-ink-muted">
          Ready around <span className="font-medium text-ink">{harvestDate(f.harvestInDays)}</span>
        </p>
        <div className="mt-4" role="img" aria-label={`${kg(sold)} kg already sold, ${kg(extra)} kg extra.`}>
          <div className="flex h-4 overflow-hidden rounded-sm bg-bg-deep">
            <div className="bg-primary transition-[width] duration-700" style={{ width: `${(sold / f.predictedKg) * 100}%` }} />
            <div className="bg-surplus transition-[width] duration-700" style={{ width: `${(extra / f.predictedKg) * 100}%` }} />
          </div>
          <div className="mt-2 flex justify-between gap-3 text-base text-ink-muted">
            <span className="flex items-center gap-1.5">
              <span aria-hidden="true" className="size-2.5 rounded-sm bg-primary" />
              Already sold {kg(sold)} kg
            </span>
            {extra > 0 ? (
              <span className="flex items-center gap-1.5">
                <span aria-hidden="true" className="size-2.5 rounded-sm bg-surplus" />
                Extra {kg(extra)} kg
              </span>
            ) : null}
          </div>
        </div>
      </Card>

      {/* 3. Extra produce */}
      <Card id="demo-card-extra" title="Extra produce">
        {extra > 0 ? (
          <>
            <p className="mt-2 font-display text-5xl leading-none text-ink">
              {kg(surplus.open)} <span className="text-2xl">kg</span>
            </p>
            <p className="mt-2 text-lg text-ink-muted">{surplus.open > 0 ? "still to sell or give" : "all placed. Nothing goes to waste."}</p>
          </>
        ) : (
          <p className="mt-2 text-xl text-ink-muted">Nothing extra right now.</p>
        )}

        <div className="mt-5 space-y-3">
          <button
            id="demo-sell"
            type="button"
            disabled={!sale}
            onClick={() => sale && dispatch({ type: "acceptMatch", matchId: sale.id })}
            className="flex min-h-14 w-full items-center justify-center gap-2.5 rounded-md bg-primary px-5 text-lg font-medium text-white transition-colors hover:bg-primary-deep disabled:cursor-not-allowed disabled:bg-primary/35"
          >
            <Store size={20} strokeWidth={1.5} aria-hidden="true" />
            Sell to a restaurant
          </button>
          {sale ? <Offer m={sale} /> : null}
          <button
            id="demo-donate"
            type="button"
            disabled={!donation}
            onClick={() => donation && dispatch({ type: "acceptMatch", matchId: donation.id })}
            className="flex min-h-14 w-full items-center justify-center gap-2.5 rounded-md border border-primary px-5 text-lg font-medium text-primary transition-colors hover:bg-primary-tint disabled:cursor-not-allowed disabled:border-line disabled:text-ink-muted"
          >
            <HandHeart size={20} strokeWidth={1.5} aria-hidden="true" />
            Donate to food bank
          </button>
          {donation ? <Offer m={donation} /> : null}
          {extra > 0 && offers.length === 0 && committed.length === 0 ? (
            <p className="text-base text-ink-muted">Looking for kitchens nearby…</p>
          ) : null}
        </div>

        <ul id="demo-extra-status" aria-live="polite" className="mt-5 space-y-2 empty:hidden">
          {committed.map((m) => (
            <li key={m.id} className="flex items-baseline justify-between gap-3 border-t border-line pt-2 text-base">
              <span className="text-ink">
                {kg(m.kg)} kg · {establishmentById(m.establishmentId).name}
              </span>
              <span className={`shrink-0 font-medium ${m.status === "delivered" ? "text-primary" : "text-ink-muted"}`}>
                {isDonation(m) && m.status === "accepted" ? "Donation confirmed" : STATUS_TEXT[m.status]}
              </span>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}

function Offer({ m }: { m: Match }) {
  const e = establishmentById(m.establishmentId);
  return (
    <p className="px-1 text-base text-ink-muted">
      {e.name} · {m.kg} kg · {m.distanceKm} km
    </p>
  );
}
