import { Section, Eyebrow, Heading, Card, Reveal, RevealGroup, RevealItem } from "@/components/shell";

const slots = [1, 2, 3, 4];

export function TeamSection() {
  return (
    <Section id="team" aria-labelledby="team-heading">
      <Reveal>
        <Eyebrow number="06">Team</Eyebrow>
      </Reveal>
      <Reveal delay={0.05} className="mt-5">
        <Heading id="team-heading" text="The people behind Farmore." emphasis="people" className="max-w-[18ch]" />
      </Reveal>
      <RevealGroup as="ul" className="mt-12 grid list-none gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {slots.map((n) => (
          <RevealItem as="li" key={n}>
            <Card as="article" tone="placeholder" className="group h-full p-6 transition-[transform,border-color,background-color] duration-300 hover:-translate-y-1 hover:border-primary/50 hover:bg-white/60 md:p-6">
              <div
                role="img"
                aria-label="Photo placeholder"
                className="mb-5 flex size-24 items-center justify-center rounded-full border-2 border-dashed border-ink-muted/50 text-xs transition-colors group-hover:border-primary/60 group-hover:text-primary"
              >
                Photo
              </div>
              <h3 className="font-display text-xl text-ink-muted">[TEAM MEMBER NAME]</h3>
              <p className="mt-1 text-lg">[Role]</p>
              <p className="mt-3 text-lg">[One-line bio]</p>
              <p className="mt-4 text-sm text-primary opacity-0 transition-opacity group-hover:opacity-100">[LinkedIn or contact link]</p>
            </Card>
          </RevealItem>
        ))}
      </RevealGroup>
      <p className="mt-8 text-sm text-ink-muted">Placeholders — to be filled by the Farmore team.</p>
    </Section>
  );
}
