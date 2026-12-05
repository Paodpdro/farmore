"use client";

import { motion } from "framer-motion";
import { Section, Eyebrow, Heading, Card, Button, Reveal, RevealGroup, RevealItem } from "@/components/shell";

/* ---------- B: how it works ---------- */

const steps = [
  { n: "01", title: "Sensor", body: "A probe in the field reads soil and crop conditions every minute.", icon: "sensor" },
  { n: "02", title: "Forecast", body: "Farmore predicts the harvest weeks ahead, and spots surplus early.", icon: "forecast" },
  { n: "03", title: "Match", body: "Surplus is offered to kitchens and food banks short on that crop.", icon: "match" },
] as const;

const draw = {
  rest: { pathLength: 1, opacity: 1 },
  hover: { pathLength: [0, 1], opacity: 1, transition: { duration: 0.7, ease: "easeOut" as const } },
};
const pulse = {
  rest: { scale: 1, opacity: 0 },
  hover: { scale: [0.6, 1.6], opacity: [0.7, 0], transition: { duration: 0.9, repeat: 1 } },
};

function StepIcon({ kind }: { kind: (typeof steps)[number]["icon"] }) {
  const common = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg viewBox="0 0 48 48" width="48" height="48" aria-hidden="true" className="text-primary">
      {kind === "sensor" ? (
        <>
          <motion.circle cx="24" cy="14" r="9" {...common} variants={pulse} style={{ transformOrigin: "24px 14px" }} />
          <path d="M24 42V20" {...common} />
          <rect x="18" y="10" width="12" height="8" rx="2" {...common} />
          <path d="M14 42h20" {...common} />
        </>
      ) : kind === "forecast" ? (
        <>
          <path d="M8 40V8M8 40h32" {...common} />
          <motion.path d="M12 34l8-8 6 5 12-14" {...common} variants={draw} />
          <motion.circle cx="38" cy="17" r="3" className="fill-accent" stroke="none" variants={pulse} style={{ transformOrigin: "38px 17px" }} />
        </>
      ) : (
        <>
          <circle cx="11" cy="24" r="6" {...common} />
          <circle cx="37" cy="24" r="6" {...common} className="text-alert" stroke="currentColor" />
          <motion.path d="M17 24c6-8 8-8 14 0" {...common} className="text-accent" stroke="currentColor" variants={draw} />
        </>
      )}
    </svg>
  );
}

/* ---------- C: who it's for ---------- */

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

/* ---------- D: voices (placeholders, unchanged) ---------- */

const mentors = [
  { name: "[MENTOR NAME]", role: "[Role, Organization]" },
  { name: "[MENTOR NAME]", role: "[Role, Organization]" },
] as const;
const farmers = [
  { name: "[FARMER NAME]", role: "[Farm, Area]" },
  { name: "[FARMER NAME]", role: "[Farm, Area]" },
] as const;

function PhotoPlaceholder() {
  return (
    <span
      role="img"
      aria-label="Photo placeholder"
      className="flex size-16 shrink-0 items-center justify-center rounded-full border border-dashed border-ink-muted/50 text-ink-muted"
    >
      <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
        <circle cx="12" cy="9" r="3.5" />
        <path d="M5 20c0-4 3-6 7-6s7 2 7 6" />
      </svg>
    </span>
  );
}

function VoiceGroup({
  heading,
  people,
}: {
  heading: string;
  people: readonly { name: string; role: string }[];
}) {
  return (
    <div>
      <Reveal>
        <h4 className="font-display text-xl font-medium text-ink">{heading}</h4>
      </Reveal>
      <RevealGroup as="ul" className="mt-6 grid gap-5 sm:grid-cols-2">
        {people.map((p, i) => (
          <RevealItem as="li" key={i} className="list-none">
            <Card as="figure" tone="placeholder" className="h-full">
              <div className="flex items-center gap-4">
                <PhotoPlaceholder />
                <figcaption>
                  <p className="font-sans text-sm font-semibold text-ink-muted">{p.name}</p>
                  <p className="font-sans text-sm text-ink-muted">{p.role}</p>
                </figcaption>
              </div>
              <blockquote className="mt-5 font-display text-lg italic leading-snug text-ink-muted">
                &ldquo;[Quote to be supplied by the team]&rdquo;
              </blockquote>
            </Card>
          </RevealItem>
        ))}
      </RevealGroup>
    </div>
  );
}

/* ---------- Section ---------- */

export function WhatSection() {
  return (
    <Section id="what" tone="deep" aria-labelledby="what-heading">
      <Reveal>
        <Eyebrow number="04">What Farmore does</Eyebrow>
        <Heading id="what-heading" className="mt-6 max-w-[20ch]" text="From field sensor to full plate." emphasis="full plate." />
        <p className="mt-6 max-w-[48ch] text-xl leading-relaxed text-ink-muted">
          Farms can&rsquo;t see their harvest early, so surplus spoils while kitchens nearby run short.
        </p>
      </Reveal>

      {/* B: three steps */}
      <RevealGroup as="ol" className="mt-14 grid list-none gap-5 md:grid-cols-3">
        {steps.map((s, i) => (
          <RevealItem as="li" key={s.n} className="relative">
            <motion.div
              tabIndex={0}
              initial="rest"
              animate="rest"
              whileHover="hover"
              whileFocus="hover"
              className="group h-full rounded-lg border border-line bg-white/60 p-7 outline-offset-4 transition-[background-color,border-color,transform,box-shadow] duration-300 hover:-translate-y-1 hover:border-primary hover:bg-white hover:shadow-[0_18px_40px_-24px] hover:shadow-ink/40 focus-visible:-translate-y-1 focus-visible:border-primary focus-visible:bg-white"
            >
              <div className="flex items-center justify-between">
                <StepIcon kind={s.icon} />
                <span aria-hidden="true" className="font-display text-4xl text-primary/30 transition-colors group-hover:text-primary">
                  {s.n}
                </span>
              </div>
              <h3 className="mt-6 font-display text-3xl text-ink">{s.title}</h3>
              <p className="mt-2 text-lg leading-relaxed text-ink-muted">{s.body}</p>
            </motion.div>
            {i < steps.length - 1 ? (
              <span aria-hidden="true" className="absolute -right-4 top-1/2 z-10 hidden -translate-y-1/2 text-2xl text-primary md:block">
                →
              </span>
            ) : null}
          </RevealItem>
        ))}
      </RevealGroup>

      {/* C: who it's for */}
      <div className="mt-16 grid gap-6 md:grid-cols-2">
        {audiences.map((a, i) => (
          <Reveal key={a.title} delay={i * 0.08} className="h-full">
            <Card as="section" tone={a.tone} className="flex h-full flex-col transition-transform duration-300 hover:-translate-y-1">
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

      {/* D: voices */}
      <div className="mt-20 md:mt-28">
        <Reveal>
          <h3 className="font-display text-[clamp(1.75rem,3vw,2.5rem)] font-medium leading-[1.1] tracking-[-0.01em] text-ink">
            Voices from the <em className="font-normal italic text-primary">field.</em>
          </h3>
        </Reveal>
        <div className="mt-10 grid gap-12 lg:grid-cols-2 lg:gap-10">
          <VoiceGroup heading="Mentors" people={mentors} />
          <VoiceGroup heading="Farmers" people={farmers} />
        </div>
        <Reveal className="mt-8">
          <p className="text-sm text-ink-muted">Placeholders — to be filled by the Farmore team.</p>
        </Reveal>
      </div>
    </Section>
  );
}
