import { Eyebrow, Heading, Reveal, RevealGroup, RevealItem, Section } from "@/components/shell";
import { team } from "@/lib/team";

export function TeamSection() {
  return (
    <Section id="team" aria-labelledby="team-heading">
      <Reveal>
        <Eyebrow number="06">Team</Eyebrow>
        <Heading id="team-heading" className="mt-5 max-w-[18ch]" text="The people behind Farmore." emphasis="Farmore." />
      </Reveal>
      <RevealGroup as="ul" className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {team.map((p) => (
          <RevealItem as="li" key={p.name}>
            <article className="group h-full overflow-hidden rounded-lg border border-line bg-white/70 shadow-sm transition-[border-color,box-shadow] duration-500 hover:border-primary/50 hover:shadow-md">
              <div className="aspect-[4/5] overflow-hidden bg-bg-deep">
                {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized WebP, no optimiser needed */}
                <img
                  src={p.photo}
                  alt={`Portrait of ${p.name}`}
                  width={640}
                  height={800}
                  loading="lazy"
                  decoding="async"
                  className="size-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
              </div>
              <div className="p-5">
                <h3 className="font-display text-xl leading-snug text-ink">{p.name}</h3>
                <p className="mt-1 text-lg leading-snug text-ink-muted">{p.role}</p>
              </div>
            </article>
          </RevealItem>
        ))}
      </RevealGroup>
    </Section>
  );
}
