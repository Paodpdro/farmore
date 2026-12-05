"use client";

import { Network, ScanLine, type LucideIcon } from "lucide-react";
import { Section, Eyebrow, Heading, Card, Button, Reveal, RevealGroup, RevealItem } from "@/components/shell";
import { ModuleViewer } from "./ModuleViewer";
import { DataFlow } from "./DataFlow";
import { TomatoCompare } from "./TomatoCompare";

/* ---------- the two parts ---------- */

const parts: { kicker: string; title: string; body: string; points: string[]; Icon: LucideIcon }[] = [
  {
    kicker: "Hardware",
    title: "The Module",
    body: "A small box with sensors and a camera. It builds each batch's quality profile and grade.",
    points: ["Weight", "Firmness", "Brix (sweetness)", "Size and condition"],
    Icon: ScanLine,
  },
  {
    kicker: "Software",
    title: "The Network",
    body: "Sends each batch to the buyer whose needs match it.",
    points: ["Hotel kitchens", "Caterers", "F&B outlets", "Processors"],
    Icon: Network,
  },
];

/* ---------- who it's for ---------- */

const audiences = [
  {
    tone: "sage" as const,
    title: "For farms",
    cta: "Bring Farmore to your farm",
    bullets: ["Earn from your surplus, not just your best fruit.", "Proof of quality for every batch.", "Keep growing what you already grow."],
  },
  {
    tone: "sand" as const,
    title: "For kitchens & buyers",
    cta: "Join as a buyer",
    bullets: ["Know exactly what you're getting.", "Buy at the right grade and price.", "Local produce, measured before it ships."],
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
        <Heading
          id="what-heading"
          className="mt-6 max-w-[24ch]"
          text="We are not asking farmers to grow more. We are helping them earn more from what they already grow."
          emphasis="earn more"
        />
        <p className="mt-6 max-w-[52ch] text-xl leading-relaxed text-ink-muted">
          Farmore&rsquo;s module measures what each batch of surplus produce is actually good for, and the network matches it to the F&amp;B buyer who needs exactly that.
        </p>
      </Reveal>

      {/* the two parts, side by side */}
      <RevealGroup as="ul" className="mt-14 grid list-none gap-5 md:grid-cols-2">
        {parts.map((p) => (
          <RevealItem as="li" key={p.title}>
            <div className="h-full rounded-lg border border-line bg-white/70 p-7 shadow-sm md:p-8">
              <div className="flex items-center gap-4">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-md border border-primary/30 text-primary">
                  <p.Icon size={24} strokeWidth={1.5} aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-medium uppercase tracking-[0.14em] text-primary">{p.kicker}</p>
                  <h3 className="font-display text-3xl text-ink">{p.title}</h3>
                </div>
              </div>
              <p className="mt-5 text-lg leading-relaxed text-ink">{p.body}</p>
              <ul className="mt-4 grid grid-cols-1 gap-y-2 text-lg text-ink-muted sm:grid-cols-2 sm:gap-x-4">
                {p.points.map((pt) => (
                  <li key={pt} className="flex gap-2.5">
                    <span aria-hidden="true" className="mt-3.5 h-px w-3 shrink-0 bg-primary" />
                    {pt}
                  </li>
                ))}
              </ul>
            </div>
          </RevealItem>
        ))}
      </RevealGroup>

      {/* ugly but good */}
      <div className="mt-24 md:mt-32">
        <SubHeading kicker="Why measure" title="Looks are not quality." lede="A blemished tomato can be just as sweet as a perfect one. It suits a different buyer." />
        <Reveal className="mt-10">
          <TomatoCompare />
        </Reveal>
      </div>

      {/* the module, in 3D */}
      <div className="mt-24 md:mt-32">
        <SubHeading
          kicker="Inside the module"
          title="A small box that checks the crop."
          lede="Sensors measure weight, firmness and Brix. A camera and an image model (CNN) check size and visible condition. Items marked [confirm] are not final."
        />
        <Reveal className="mt-10 rounded-lg border border-line bg-white/70 p-4 shadow-sm md:p-8">
          <ModuleViewer />
        </Reveal>
      </div>

      {/* the data flow */}
      <div className="mt-24 md:mt-32">
        <SubHeading kicker="How a batch moves" title="From the module to a kitchen." lede="Every batch follows the same path, from the farm to the right buyer." />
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
