"use client";

import { useEffect, useRef } from "react";
import { animate, motion, useInView, useMotionValue, useTransform } from "framer-motion";
import { Section, Eyebrow, Heading, Reveal, RevealGroup, RevealItem, useMotionPaused } from "@/components/shell";
import { pilotProjection } from "@/lib/mock-data";

function CountUp({ value, className }: { value: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const paused = useMotionPaused();
  const mv = useMotionValue(value);
  const text = useTransform(mv, (v) => Math.round(v).toLocaleString("en-US"));

  useEffect(() => {
    if (paused) {
      mv.set(value);
      return;
    }
    if (!inView) {
      mv.set(0);
      return;
    }
    const controls = animate(mv, value, { duration: 1.6, ease: [0.22, 1, 0.36, 1] });
    return () => controls.stop();
  }, [inView, paused, value, mv]);

  return (
    <span ref={ref} className={className}>
      <span className="sr-only">{value.toLocaleString("en-US")}</span>
      <motion.span aria-hidden="true">{text}</motion.span>
    </span>
  );
}

const stats = [
  { value: pilotProjection.kgRescued, label: "kg rescued", accent: true },
  { value: pilotProjection.kitchensSupplied, label: "kitchens supplied", accent: false },
  { value: pilotProjection.compostReturnedKg, label: "kg compost returned", accent: false },
  { value: pilotProjection.farmsConnected, label: "farms connected", accent: false },
];

export function ImpactSection() {
  return (
    <Section id="impact" tone="ink" aria-labelledby="impact-heading">
      <Reveal>
        <Eyebrow number="06" tone="onDark">Impact</Eyebrow>
      </Reveal>
      <Reveal delay={0.05} className="mt-5">
        <Heading id="impact-heading" tone="onDark" text="What one season could look like." emphasis="could" className="max-w-[18ch]" />
      </Reveal>
      <Reveal delay={0.1} className="mt-6">
        <span className="inline-flex items-center gap-2 rounded-full border border-accent px-3.5 py-1.5 text-sm font-medium text-accent">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-accent" />
          {pilotProjection.label}
        </span>
      </Reveal>

      <RevealGroup as="ul" className="mt-14 grid list-none grid-cols-1 gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <RevealItem as="li" key={s.label} className="border-t border-white/20 pt-6">
            <CountUp
              value={s.value}
              className={`block font-display text-[clamp(3.5rem,7vw,6rem)] font-light leading-none tabular-nums ${
                s.accent ? "text-accent" : "text-on-ink"
              }`}
            />
            <span className="mt-3 block text-base text-on-ink-muted">{s.label}</span>
          </RevealItem>
        ))}
      </RevealGroup>

      <Reveal className="mt-14">
        <p className="text-sm text-on-ink-muted">Simulated figures from the demo data — not real results.</p>
      </Reveal>
    </Section>
  );
}
