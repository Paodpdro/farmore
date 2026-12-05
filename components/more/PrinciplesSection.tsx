import { Section, Eyebrow, Heading, ChapterNumber, Reveal } from "@/components/shell";

const principles = [
  {
    text: "Farmers own their data.",
    emphasis: "data.",
    body: "Readings from a farm belong to that farm. Nothing is shared or matched without the farmer's say-so.",
  },
  {
    text: "Local first.",
    emphasis: "first.",
    body: "Surplus goes to kitchens and food banks nearby before anywhere else.",
  },
  {
    text: "Nothing wasted.",
    emphasis: "wasted.",
    body: "Spare harvest finds a plate. Kitchen scraps return to the soil as compost.",
  },
];

export function PrinciplesSection() {
  return (
    <Section id="principles" aria-labelledby="principles-heading">
      <Reveal>
        <Eyebrow number="07">Principles</Eyebrow>
      </Reveal>
      <h2 id="principles-heading" className="sr-only">Three principles</h2>
      <ol className="mt-12 divide-y divide-line border-y border-line">
        {principles.map((p, i) => (
          <li key={p.text}>
            <Reveal className="grid gap-4 py-10 md:grid-cols-[auto_1fr_minmax(0,22rem)] md:items-center md:gap-12 md:py-14">
              <ChapterNumber n={i + 1} />
              <Heading as="h3" size="xl" text={p.text} emphasis={p.emphasis} />
              <p className="text-ink-muted">{p.body}</p>
            </Reveal>
          </li>
        ))}
      </ol>
    </Section>
  );
}
