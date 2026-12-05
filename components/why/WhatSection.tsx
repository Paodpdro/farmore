"use client";

import { ArrowRight, ChartLine, Radio, Store, type LucideIcon } from "lucide-react";
import { Section, Eyebrow, Heading, Card, Button, Reveal, RevealGroup, RevealItem } from "@/components/shell";
import { DeviceDiagram } from "./DeviceDiagram";
import { DataFlow } from "./DataFlow";

/* ---------- how it works ---------- */

const steps: { n: string; title: string; body: string; Icon: LucideIcon }[] = [
  { n: "01", title: "Sensor", body: "A probe in the field reads soil and crop conditions every minute.", Icon: Radio },
  { n: "02", title: "Forecast", body: "Farmore predicts the harvest weeks ahead, and spots surplus early.", Icon: ChartLine },
  { n: "03", title: "Match", body: "Surplus is offered to kitchens and food banks short on that crop.", Icon: Store },
];

/* ---------- who it's for ---------- */

const audiences = [
  {
    tone: "sage" as const,
    title: "For farms",
    cta: "Bring Farmore to your farm",
    bullets: ["See your harvest before you pick it.", "Sell surplus while it is fresh.", "Keep ownership of your data."],
  },
  {
    tone: "sand" as const,
    title: "For kitchens & food banks",
    cta: "Join as a kitchen",
    bullets: ["See which local crops are coming, and when.", "Reserve surplus from farms nearby.", "Food banks receive surplus as donations."],
  },
];

function SubHeading({ kicker, title, lede }: { kicker: string; title: string; lede: string }) {
  return (
    <Reveal>
      <p className="text-sm font-medium uppercase tracking-[0.14em] text-primary">{kicker}</p>
      <h3 className="mt-3 font-display text-[clamp(1.75rem,3vw,2.5rem)] font-medium leading-[1.1] tracking-[-0.01em] text-ink">{title}</h3>
      <p className="mt-3 max-w-[52ch] text-lg leading-relaxed text-ink-muted">{lede}</p>
    </Reveal>
  );
}

export function WhatSection() {
  return (
    <Section id="what" aria-labelledby="what-heading">
      <Reveal>
        <Eyebrow number="04">What Farmore does</Eyebrow>
        <Heading id="what-heading" className="mt-6 max-w-[20ch]" text="From field sensor to full plate." emphasis="full plate." />
        <p className="mt-6 max-w-[48ch] text-xl leading-relaxed text-ink-muted">
          Farms can&rsquo;t see their harvest early, so surplus spoils while kitchens nearby run short.
        </p>
      </Reveal>

      {/* three steps */}
      <RevealGroup as="ol" className="mt-14 grid list-none gap-5 md:grid-cols-3">
        {steps.map((s, i) => (
          <RevealItem as="li" key={s.n} className="relative">
            <div className="group h-full rounded-lg border border-line bg-white/70 p-7 shadow-sm transition-[border-color,background-color] duration-500 hover:border-primary/60 hover:bg-white">
              <div className="flex items-center justify-between">
                <span className="flex size-12 items-center justify-center rounded-md border border-primary/30 text-primary transition-colors duration-500 group-hover:border-primary">
                  <s.Icon size={24} strokeWidth={1.5} aria-hidden="true" />
                </span>
                <span aria-hidden="true" className="font-display text-3xl text-primary/30 transition-colors duration-500 group-hover:text-primary">
                  {s.n}
                </span>
              </div>
              <h3 className="mt-6 font-display text-3xl text-ink">{s.title}</h3>
              <p className="mt-2 text-lg leading-relaxed text-ink-muted">{s.body}</p>
            </div>
            {i < steps.length - 1 ? (
              <ArrowRight
                aria-hidden="true"
                size={20}
                strokeWidth={1.5}
                className="absolute -right-[18px] top-1/2 z-10 hidden -translate-y-1/2 text-primary md:block"
              />
            ) : null}
          </RevealItem>
        ))}
      </RevealGroup>

      {/* the field unit */}
      <div className="mt-24 md:mt-32">
        <SubHeading
          kicker="Inside the field unit"
          title="One small unit per field."
          lede="It measures the soil and the air, and sends the readings on. Items marked [confirm] are not final yet."
        />
        <Reveal className="mt-10 rounded-lg border border-line bg-white/70 p-6 shadow-sm md:p-10">
          <DeviceDiagram />
        </Reveal>
      </div>

      {/* the data flow */}
      <div className="mt-24 md:mt-32">
        <SubHeading kicker="How the data moves" title="From the soil to a kitchen." lede="Each reading follows the same path, from the field to the marketplace." />
        <Reveal className="mt-10 rounded-lg border border-line bg-white/70 p-6 shadow-sm md:p-10">
          <DataFlow />
        </Reveal>
      </div>

      {/* who it's for */}
      <div className="mt-24 grid gap-6 md:mt-32 md:grid-cols-2">
        {audiences.map((a, i) => (
          <Reveal key={a.title} delay={i * 0.08} className="h-full">
            <Card as="section" tone={a.tone} className="flex h-full flex-col">
              <Heading as="h3" size="md" text={a.title} />
              <ul className="mt-6 space-y-3 text-lg text-ink">
                {a.bullets.map((b) => (
                  <li key={b} className="flex gap-3">
                    <span aria-hidden="true" className="mt-3.5 h-px w-4 shrink-0 bg-ink" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-auto pt-8">
                <Button href="#contact">{a.cta}</Button>
              </div>
            </Card>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
