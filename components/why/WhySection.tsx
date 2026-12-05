"use client";

import { useState } from "react";
import { Section, Kicker, Heading, Card, Reveal, RevealGroup, RevealItem, StatTile } from "@/components/shell";
import { Segmented } from "@/components/more/Segmented";
import { cropOptions, findings, mentorInsights, SOURCE_MOM, sortingReasons, whatWeDo, type Crop } from "./content";

const BAR_MAX = 60;

function SurveyChart() {
  const [crop, setCrop] = useState<Crop>("tomato");
  const cropLabel = cropOptions.find((c) => c.value === crop)?.label ?? "";

  return (
    <Card className="h-full">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-lg font-semibold leading-6 text-ink">What farmers told the Ministry</h3>
        <Segmented label="Crop" options={cropOptions} value={crop} onChange={setCrop} />
      </div>
      <p className="mt-1 text-sm text-ink-secondary">Why {cropLabel.toLowerCase()} farmers do not sort, share of farmers</p>

      <ul className="mt-6 grid list-none gap-4 p-0" aria-label={`Why ${cropLabel.toLowerCase()} farmers do not sort`}>
        {sortingReasons.map((r) => {
          const v = r.pct[crop];
          return (
            <li key={r.id}>
              <div className="flex items-baseline justify-between gap-4">
                <span className={`text-sm ${r.accent ? "font-medium text-ink" : "text-ink-secondary"}`}>{r.label}</span>
                <span className={`font-mono text-sm tabular-nums ${r.accent ? "text-brand-text" : "text-ink-muted"}`}>
                  {v === null ? "Not reported" : `${v}%`}
                </span>
              </div>
              <div className="mt-1.5 h-2 rounded-sm bg-surface-200" aria-hidden="true">
                {v !== null ? (
                  <div
                    className={`h-full rounded-sm transition-[width] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                      r.accent ? "bg-action" : "bg-line-strong"
                    }`}
                    style={{ width: `${(v / BAR_MAX) * 100}%` }}
                  />
                ) : null}
              </div>
            </li>
          );
        })}
      </ul>

      <p className="mt-6 text-[15px] leading-6 text-ink">Farmore answers it: each grade gets its own buyer, so sorting pays.</p>
      <p className="fm-meta mt-3">Source: {SOURCE_MOM}, farmer survey</p>
    </Card>
  );
}

export function WhySection() {
  return (
    <Section id="why" tone="raised" aria-labelledby="why-heading">
      <Reveal>
        <Kicker>Why it matters</Kicker>
      </Reveal>
      <Reveal delay={0.05} className="mt-3">
        <Heading id="why-heading" size="display" text="Good produce is lost between the farm and the buyer" className="max-w-[22ch]" />
      </Reveal>

      {/* The one big number */}
      <Reveal delay={0.1} className="mt-12">
        <div className="flex flex-wrap items-end gap-x-10 gap-y-4">
          <p className="text-[72px] font-medium leading-[72px] tracking-[-2px] text-brand-text tabular-nums md:text-[120px] md:leading-[112px] md:tracking-[-3px]">
            18%
          </p>
          <div className="pb-1">
            <p className="text-xl font-medium leading-7 text-ink">of Qatar&rsquo;s vegetables are lost</p>
            <p className="text-lg leading-7 text-ink-secondary">vs 14% globally</p>
            <p className="fm-meta mt-2">Source: {SOURCE_MOM}</p>
          </div>
        </div>
      </Reveal>

      {/* Three findings, one row */}
      <RevealGroup className="mt-10 grid gap-4 md:grid-cols-3">
        {findings.map((f) => (
          <RevealItem key={f.label}>
            <Card tone="well" className="h-full">
              <StatTile label={f.label} value={f.value} note={`Source: ${f.source}`} />
            </Card>
          </RevealItem>
        ))}
      </RevealGroup>

      {/* What we do */}
      <div className="mt-16">
        <Reveal>
          <Heading as="h3" size="h2" text="What we do" />
        </Reveal>
        <RevealGroup as="ul" className="mt-5 grid list-none gap-4 p-0 md:grid-cols-3">
          {whatWeDo.map((s) => (
            <RevealItem as="li" key={s.title}>
              <Card className="h-full">
                <h4 className="text-lg font-semibold leading-6 text-ink">{s.title}</h4>
                <p className="mt-1 text-[15px] leading-6 text-ink-secondary">{s.line}</p>
              </Card>
            </RevealItem>
          ))}
        </RevealGroup>
      </div>

      {/* Farmers' voice: survey */}
      <Reveal className="mt-16">
        <SurveyChart />
      </Reveal>

      {/* Mentors */}
      <div className="mt-16">
        <Reveal>
          <Heading as="h3" size="h2" text="What we heard from mentors" />
        </Reveal>
        <RevealGroup as="ul" className="mt-5 grid list-none gap-4 p-0 sm:grid-cols-2 lg:grid-cols-3">
          {mentorInsights.map((m) => (
            <RevealItem as="li" key={m.name}>
              <Card tone="well" className="h-full">
                <p className="text-[15px] leading-6 text-ink">{m.text}</p>
                <p className="mt-3 text-sm font-medium leading-5 text-ink">{m.name}</p>
                <p className="fm-caption">{m.role}</p>
              </Card>
            </RevealItem>
          ))}
        </RevealGroup>
        <p className="fm-meta mt-4">Paraphrased from mentor sessions at NextGen Founders, 4&ndash;5 Dec 2026</p>
      </div>
    </Section>
  );
}
