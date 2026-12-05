import {
  Section,
  Eyebrow,
  Heading,
  Lede,
  Card,
  Chip,
  ChapterNumber,
  Reveal,
  RevealGroup,
  RevealItem,
} from "@/components/shell";

const problems = [
  {
    n: "01",
    title: "Farmers plant blind.",
    body: "Nobody gives them an early read on how much they will harvest, so they guess.",
  },
  {
    n: "02",
    title: "Surplus goes to waste.",
    body: "Good produce spoils on one side of Qatar while kitchens on the other run short.",
  },
  {
    n: "03",
    title: "No link between the two.",
    body: "Farms and kitchens have no shared, early signal to find each other.",
  },
] as const;

const mentors = [
  { name: "[MENTOR NAME]", role: "[Role, Organization]" },
  { name: "[MENTOR NAME]", role: "[Role, Organization]" },
] as const;
const farmers = [
  { name: "[FARMER NAME]", role: "[Farm, Area]" },
  { name: "[FARMER NAME]", role: "[Farm, Area]" },
] as const;

function Placeholder({ children }: { children: string }) {
  return (
    <span className="inline-block rounded-sm border border-dashed border-ink-muted/50 px-2 py-0.5 font-sans text-sm text-ink-muted">
      {children}
    </span>
  );
}

function IconSensor() {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
      <path d="M8 14V6" />
      <path d="M8 9C5 9 4 7 4 4c3 0 4 2 4 5Z" />
      <path d="M8 7c0-2 1-3.5 4-3.5 0 2.5-1.2 3.5-4 3.500Z" />
    </svg>
  );
}
function IconForecast() {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 13V3" />
      <path d="M2 13h12" />
      <path d="M4 10l3-3 2 2 4-4" />
    </svg>
  );
}
function IconMatch() {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="4" cy="8" r="2" />
      <circle cx="12" cy="8" r="2" />
      <path d="M6 8h4" />
    </svg>
  );
}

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

export function WhySection() {
  return (
    <Section id="why" aria-labelledby="why-heading">
      <Reveal>
        <Eyebrow number="03">Why Farmore</Eyebrow>
        <Heading
          id="why-heading"
          className="mt-6 max-w-[18ch]"
          text="Good food, in the wrong place."
          emphasis="wrong place."
        />
      </Reveal>

      <RevealGroup as="ul" className="mt-14 grid gap-5 md:mt-20 md:grid-cols-3">
        {problems.map((p) => (
          <RevealItem as="li" key={p.n} className="list-none">
            <Card as="div" className="h-full">
              <ChapterNumber n={p.n} />
              <h3 className="mt-6 font-display text-2xl font-medium leading-tight text-ink">{p.title}</h3>
              <p className="mt-3 text-base leading-relaxed text-ink-muted">{p.body}</p>
            </Card>
          </RevealItem>
        ))}
      </RevealGroup>

      <Reveal className="mt-6">
        {/* STAT PLACEHOLDER: put a sourced figure here, e.g. the share of Qatar's food that is
            imported, or food waste per capita. Needs a citation and a page footnote. Do not guess. */}
        <p className="text-sm text-ink-muted">
          <Placeholder>[STAT — source needed]</Placeholder>
        </p>
      </Reveal>

      <div className="mt-20 grid gap-10 border-t border-line pt-14 md:mt-28 md:grid-cols-[1fr_1.2fr] md:gap-16 md:pt-20">
        <Reveal>
          <h3 className="font-display text-[clamp(1.75rem,3vw,2.5rem)] font-medium leading-[1.1] tracking-[-0.01em] text-ink">
            What we <em className="font-normal italic text-primary">do.</em>
          </h3>
        </Reveal>
        <Reveal delay={0.1}>
          <Lede>
            Farmore reads sensors in the field, predicts each harvest early, and matches the surplus
            to the restaurants, cafés, hotels and food banks that need it.
          </Lede>
          <ul className="mt-6 flex flex-wrap gap-2" aria-label="Capabilities">
            <li><Chip tone="healthy"><IconSensor />Sensors</Chip></li>
            <li><Chip tone="healthy"><IconForecast />Forecasts</Chip></li>
            <li><Chip tone="healthy"><IconMatch />Matching</Chip></li>
          </ul>
        </Reveal>
      </div>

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
