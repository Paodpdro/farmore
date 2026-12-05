import type { ReactNode } from "react";
import { Section, Eyebrow, Heading, Reveal, RevealGroup, RevealItem } from "@/components/shell";
import { cropLabel, farms } from "@/lib/mock-data";

function Tbd({ children = "[TBD]" }: { children?: ReactNode }) {
  return (
    <span className="rounded-sm border border-dashed border-ink-muted/60 px-1.5 py-0.5 text-ink-muted">{children}</span>
  );
}

const crops = [...new Set(farms.map((f) => cropLabel[f.crop].plural))];
const areas = [...new Set(farms.map((f) => f.area))];
const list = (xs: string[]) => (xs.length > 1 ? `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}` : xs[0]);

const faqs: { q: string; a: ReactNode }[] = [
  {
    q: "Is the demo real data?",
    a: "No. Every farm, sensor reading and match in the demo is simulated sample data, made to show how Farmore would work.",
  },
  { q: "What does a sensor cost?", a: <Tbd /> },
  {
    q: "Which crops?",
    a: `The pilot data covers ${list(crops)}. More to come.`,
  },
  { q: "How are matches priced?", a: <Tbd /> },
  {
    q: "Who owns the data?",
    a: "Farmers do. Readings from a farm belong to that farm, and nothing is shared without the farmer's say-so.",
  },
  {
    q: "How do I join the pilot?",
    a: (
      <>
        Use the form <a href="#contact" className="text-primary underline underline-offset-4">below</a> and tell us whether you are a farm, a kitchen or a food bank.
      </>
    ),
  },
  {
    q: "Which areas do you cover?",
    a: `The sample network spans ${list(areas)}. Wider coverage is to be confirmed.`,
  },
  {
    q: "Does it work without internet on the farm?",
    a: (
      <>
        Sensors can report over LoRa or 4G. Details: <Tbd />
      </>
    ),
  },
];

export function FaqSection() {
  return (
    <Section id="faq" aria-labelledby="faq-heading">
      <Reveal>
        <Eyebrow number="10">FAQ</Eyebrow>
      </Reveal>
      <Reveal delay={0.05} className="mt-5">
        <Heading id="faq-heading" text="Plain questions, short answers." emphasis="short" className="max-w-[18ch]" />
      </Reveal>
      <RevealGroup as="div" className="mt-12">
        <dl className="grid gap-x-16 gap-y-10 md:grid-cols-2">
          {faqs.map((f) => (
            <RevealItem key={f.q} className="border-t border-line pt-5">
              <dt className="font-sans text-lg font-semibold text-ink">{f.q}</dt>
              <dd className="mt-2 max-w-[48ch] text-ink-muted">{f.a}</dd>
            </RevealItem>
          ))}
        </dl>
      </RevealGroup>
    </Section>
  );
}
