import Image from "next/image";
import { Section, Kicker, Heading, Reveal, RevealGroup, RevealItem } from "@/components/shell";
import { team } from "./team";

export function TeamSection() {
  return (
    <Section id="team" tone="raised" aria-labelledby="team-heading">
      <Reveal>
        <Kicker>Team</Kicker>
      </Reveal>
      <Reveal delay={0.05} className="mt-3">
        <Heading id="team-heading" size="h1" text="Four builders, one station" />
      </Reveal>

      <RevealGroup as="ul" className="mt-10 grid list-none gap-8 p-0 sm:grid-cols-2 lg:grid-cols-4">
        {team.map((m) => (
          <RevealItem as="li" key={m.name}>
            <Image
              src={m.photo}
              alt={`Portrait of ${m.name}`}
              width={160}
              height={160}
              sizes="160px"
              className="size-40 rounded-lg object-cover"
            />
            <h3 className="mt-4 text-[17px] font-medium leading-6 text-ink">{m.name}</h3>
            <p className="text-sm leading-5 text-ink-secondary">{m.title}</p>
            <p className="fm-caption mt-1 text-brand-text">{m.role}</p>
            <ul className="mt-3 grid list-none gap-2 p-0 text-sm leading-5 text-ink-secondary">
              {m.facts.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          </RevealItem>
        ))}
      </RevealGroup>
    </Section>
  );
}
