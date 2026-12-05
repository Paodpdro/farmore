import { Section, Eyebrow, Heading, Card, Button, Reveal } from "@/components/shell";

const audiences = [
  {
    tone: "sage" as const,
    title: "For farms",
    cta: "Bring Farmore to your farm",
    bullets: [
      "See your predicted yield before harvest.",
      "Find buyers for surplus while it is fresh.",
      "Keep ownership of your sensor data.",
    ],
  },
  {
    tone: "sand" as const,
    title: "For kitchens & food banks",
    cta: "Join as a kitchen",
    bullets: [
      "See which local crops are coming, and when.",
      "Reserve surplus from farms nearby.",
      "Return organic waste to the soil as compost (later phase).",
    ],
  },
];

export function WhoSection() {
  return (
    <Section id="who" tone="deep" aria-labelledby="who-heading">
      <Reveal>
        <Eyebrow number="08">Who it&rsquo;s for</Eyebrow>
      </Reveal>
      <Reveal delay={0.05} className="mt-5">
        <Heading id="who-heading" text="Two sides of one local table." emphasis="local" className="max-w-[18ch]" />
      </Reveal>
      <div className="mt-12 grid gap-6 md:grid-cols-2">
        {audiences.map((a, i) => (
          <Reveal key={a.title} delay={i * 0.08} className="h-full">
            <Card as="section" tone={a.tone} className="flex h-full flex-col">
              <Heading as="h3" size="md" text={a.title} />
              <ul className="mt-6 space-y-3 text-ink">
                {a.bullets.map((b) => (
                  <li key={b} className="flex gap-3">
                    <span aria-hidden="true" className="mt-2.5 h-px w-4 shrink-0 bg-ink" />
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
