"use client";

import { Network, ScanLine, type LucideIcon } from "lucide-react";
import { Section, Kicker, Heading, Reveal, RevealGroup, RevealItem } from "@/components/shell";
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

function SubHeading({ kicker, title, lede }: { kicker: string; title: string; lede: string }) {
  return (
    <Reveal>
      <Kicker>{kicker}</Kicker>
      <Heading as="h3" size="h1" className="mt-3" text={title} />
      <p className="mt-3 max-w-[40rem] text-lg leading-7 text-ink-secondary">{lede}</p>
    </Reveal>
  );
}

export function WhatSection() {
  return (
    <Section id="what" tone="raised" aria-labelledby="what-heading">
      <Reveal>
        <Kicker>What Farmore does</Kicker>
        <Heading
          id="what-heading"
          className="mt-3 max-w-[24ch]"
          text="We are not asking farmers to grow more. We are helping them earn more from what they already grow."
          emphasis="earn more"
        />
        <p className="mt-6 max-w-[40rem] text-lg leading-7 text-ink-secondary">
          Farmore&rsquo;s module measures what each batch of surplus produce is actually good for, and the network matches it to the F&amp;B buyer who needs exactly that.
        </p>
      </Reveal>

      {/* the two parts, side by side */}
      <RevealGroup as="ul" className="mt-14 grid list-none gap-5 md:grid-cols-2">
        {parts.map((p) => (
          <RevealItem as="li" key={p.title}>
            <div className="fm-card h-full md:p-8">
              <div className="flex items-center gap-4">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-md bg-surface-200 text-ink-secondary">
                  <p.Icon size={24} strokeWidth={1.5} aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-medium text-brand-text">{p.kicker}</p>
                  <h3 className="text-2xl font-medium leading-[30px] text-ink">{p.title}</h3>
                </div>
              </div>
              <p className="mt-5 text-lg leading-relaxed text-ink">{p.body}</p>
              <ul className="mt-4 grid grid-cols-1 gap-y-2 text-lg text-ink-secondary sm:grid-cols-2 sm:gap-x-4">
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
      <div className="mt-20 md:mt-28">
        <SubHeading kicker="Why measure" title="Looks are not quality." lede="A blemished tomato can be just as sweet as a perfect one. It suits a different buyer." />
        <Reveal className="mt-10">
          <TomatoCompare />
        </Reveal>
      </div>

      {/* the module, in 3D */}
      <div className="mt-20 md:mt-28">
        <SubHeading
          kicker="Inside the module"
          title="A small box that checks the crop."
          lede="Sensors measure weight, firmness and Brix. A camera and an image model (CNN) check size and visible condition. Items marked [confirm] are not final."
        />
        <Reveal className="mt-10 rounded-lg border border-line bg-surface-100 p-4 shadow-[var(--shadow-1)] md:p-8">
          <ModuleViewer />
        </Reveal>
      </div>

      {/* the data flow */}
      <div className="mt-20 md:mt-28">
        <SubHeading kicker="How a batch moves" title="From the module to a kitchen." lede="Every batch follows the same path, from the farm to the right buyer." />
        <Reveal className="mt-10 rounded-lg border border-line bg-surface-100 p-6 shadow-[var(--shadow-1)] md:p-10">
          <DataFlow />
        </Reveal>
      </div>

    </Section>
  );
}
