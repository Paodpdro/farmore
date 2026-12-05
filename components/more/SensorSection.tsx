"use client";

import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { Section, Eyebrow, Heading, Lede, Reveal, RevealGroup, RevealItem, useMotionPaused } from "@/components/shell";
import { motion as tokens } from "@/lib/tokens";

const parts = [
  { n: 1, title: "Solar panel", text: "Keeps the unit powered in the field." },
  { n: 2, title: "LoRa / 4G module", text: "Sends readings from the battery housing. Battery life, range: [TBD]." },
  { n: 3, title: "Soil probe", text: "Senses moisture, temperature and EC (electrical conductivity) in the root zone." },
] as const;

function Marker({ n, x, y }: { n: number; x: number; y: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={13} className="fill-ink" />
      <text x={x} y={y + 5} textAnchor="middle" fontSize={14} fontWeight={600} className="fill-white">
        {n}
      </text>
    </g>
  );
}

function SensorIllustration() {
  const paused = useMotionPaused();
  const ease = tokens.ease;
  const explode = (dy: number, delay: number) =>
    paused
      ? { initial: false as const, animate: { y: dy } }
      : {
          initial: { y: 0 },
          whileInView: { y: dy },
          viewport: { once: true, margin: "0px 0px -15% 0px" },
          transition: { duration: 1.1, ease, delay },
        };

  return (
    <svg
      viewBox="0 0 440 470"
      role="img"
      aria-label="Exploded illustration of the Farmore sensor: solar panel on top, LoRa and 4G module with battery in a housing, and a soil probe with moisture, temperature and EC sensing points going into sand and soil layers."
      className="h-auto w-full max-w-[460px]"
    >
      {/* soil cross-section (static) */}
      <rect x={20} y={290} width={400} height={60} className="fill-sand" />
      <rect x={20} y={350} width={400} height={60} className="fill-sand-deep" />
      <rect x={20} y={410} width={400} height={50} className="fill-ink-muted/40" />
      <line x1={20} y1={290} x2={420} y2={290} className="stroke-ink" strokeWidth={1.5} />
      <g className="fill-ink-muted" fontSize={11} letterSpacing={1.5}>
        <text x={30} y={282}>SURFACE</text>
        <text x={30} y={316}>SAND</text>
        <text x={30} y={376}>SOIL</text>
      </g>

      {/* probe + sensing points */}
      <motion.g {...explode(10, 0.2)}>
        <rect x={211} y={215} width={18} height={185} rx={5} className="fill-ink-muted stroke-ink" strokeWidth={1.5} />
        <circle cx={220} cy={320} r={9} className="fill-sea stroke-ink" strokeWidth={1.5} />
        <circle cx={220} cy={350} r={9} className="fill-accent stroke-ink" strokeWidth={1.5} />
        <circle cx={220} cy={380} r={9} className="fill-primary stroke-ink" strokeWidth={1.5} />
        <path d="M229 350 H330 M229 320 H330 M229 380 H330" className="stroke-ink-muted" strokeWidth={1} strokeDasharray="3 4" />
        <g className="fill-ink" fontSize={13}>
          <text x={338} y={325}>Moisture</text>
          <text x={338} y={355}>Temperature</text>
          <text x={338} y={385}>EC</text>
        </g>
        <path d="M229 270 H330" className="stroke-ink" strokeWidth={1.2} />
        <Marker n={3} x={348} y={270} />
      </motion.g>

      {/* housing: module + battery */}
      <motion.g {...explode(-8, 0.1)}>
        <rect x={165} y={140} width={110} height={72} rx={10} className="fill-white stroke-ink" strokeWidth={1.5} />
        <rect x={177} y={152} width={40} height={24} rx={4} className="fill-primary-soft stroke-ink" strokeWidth={1.2} />
        <path d="M184 164 h26 M197 158 v12" className="stroke-primary-deep" strokeWidth={1.5} />
        <rect x={177} y={184} width={54} height={16} rx={3} className="fill-accent-soft stroke-ink" strokeWidth={1.2} />
        <rect x={231} y={189} width={4} height={6} className="fill-ink" />
        <path d="M245 152 a14 14 0 0 1 14 14 M245 160 a7 7 0 0 1 7 7" fill="none" className="stroke-primary" strokeWidth={2} strokeLinecap="round" />
        <path d="M275 176 H330" className="stroke-ink" strokeWidth={1.2} />
        <Marker n={2} x={348} y={176} />
      </motion.g>

      {/* solar panel + mast */}
      <motion.g {...explode(-26, 0)}>
        <path d="M120 96 L160 36 H290 L330 96 Z" className="fill-primary-deep stroke-ink" strokeWidth={1.5} />
        <path d="M133 76 H317 M147 56 H303 M205 36 L190 96 M245 36 L260 96" fill="none" className="stroke-primary-soft" strokeWidth={1} opacity={0.7} />
        <rect x={215} y={96} width={10} height={44} className="fill-ink-muted stroke-ink" strokeWidth={1.2} />
        <path d="M292 66 H330" className="stroke-ink" strokeWidth={1.2} />
        <Marker n={1} x={348} y={66} />
      </motion.g>
    </svg>
  );
}

type Step = { title: string; text: string; icon: ReactNode };

const icon = (d: ReactNode) => (
  <svg viewBox="0 0 24 24" width={24} height={24} fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {d}
  </svg>
);

const steps: Step[] = [
  {
    title: "Sensor",
    text: "Reads soil moisture, temperature and EC in the root zone.",
    icon: icon(<><path d="M12 3v13" /><path d="M9 16h6l-3 5z" /><path d="M5 8h2M17 8h2" /></>),
  },
  {
    title: "Cloud",
    text: "Readings travel over LoRa or 4G to a central store.",
    icon: icon(<path d="M7 18a4 4 0 0 1-.5-7.97A5.5 5.5 0 0 1 17 8.5a4.75 4.75 0 0 1 0 9.5z" />),
  },
  {
    title: "Model",
    text: "Turns readings and crop type into a yield forecast.",
    icon: icon(<><path d="M4 19V5" /><path d="M4 19h16" /><path d="M7 15l4-4 3 3 5-6" /></>),
  },
  {
    title: "Farmer app",
    text: "The farmer sees the forecast and any predicted surplus.",
    icon: icon(<><rect x="7" y="3" width="10" height="18" rx="2" /><path d="M11 18h2" /></>),
  },
  {
    title: "Marketplace",
    text: "Surplus is offered to kitchens and food banks that need it.",
    icon: icon(<><path d="M4 9l1.5-5h13L20 9" /><path d="M5 9v11h14V9" /><path d="M9 20v-6h6v6" /></>),
  },
];

export function SensorSection() {
  return (
    <Section id="how-it-works" aria-labelledby="how-heading">
      <Reveal>
        <Eyebrow number="05">How it works</Eyebrow>
      </Reveal>
      <Reveal delay={0.05} className="mt-5">
        <Heading id="how-heading" text="One probe. A whole season of insight." emphasis="season" className="max-w-[18ch]" />
      </Reveal>
      <Reveal delay={0.1} className="mt-6">
        <Lede>A small solar-powered unit in the field. It listens to the soil and passes what it hears on.</Lede>
      </Reveal>

      <div className="mt-14 grid items-center gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
        <figure className="flex justify-center rounded-lg border border-line bg-white/60 p-4 md:p-8">
          <SensorIllustration />
          <figcaption className="sr-only">Exploded view of the Farmore sensor</figcaption>
        </figure>
        <RevealGroup as="ul" className="space-y-7">
          {parts.map((p) => (
            <RevealItem as="li" key={p.n} className="flex gap-4">
              <span aria-hidden="true" className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-ink text-sm font-semibold text-white">
                {p.n}
              </span>
              <div>
                <h3 className="font-display text-xl text-ink">{p.title}</h3>
                <p className="mt-1 max-w-[44ch] text-ink-muted">{p.text}</p>
              </div>
            </RevealItem>
          ))}
        </RevealGroup>
      </div>

      <div className="mt-20 md:mt-28">
        <Reveal>
          <h3 className="font-display text-2xl text-ink md:text-3xl">
            From soil to <em className="italic font-normal text-primary">supper</em>
          </h3>
        </Reveal>
        <RevealGroup as="ul" className="mt-10 flex list-none flex-col gap-14 lg:flex-row lg:gap-10">
          {steps.map((s, i) => (
            <RevealItem as="li" key={s.title} className="relative lg:flex-1">
              <span className="flex size-11 items-center justify-center rounded-full bg-primary-soft text-primary-deep">{s.icon}</span>
              <h4 className="mt-4 font-display text-xl text-ink">
                <span className="mr-2 font-sans text-xs tabular-nums text-ink-muted">0{i + 1}</span>
                {s.title}
              </h4>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">{s.text}</p>
              {i < steps.length - 1 ? (
                <span
                  aria-hidden="true"
                  className="absolute -bottom-10 left-3 rotate-90 text-flow lg:-right-9 lg:bottom-auto lg:left-auto lg:top-2.5 lg:rotate-0"
                >
                  <svg viewBox="0 0 28 24" width={28} height={24} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3 12h20M16 5l7 7-7 7" />
                  </svg>
                </span>
              ) : null}
            </RevealItem>
          ))}
        </RevealGroup>
      </div>
    </Section>
  );
}
