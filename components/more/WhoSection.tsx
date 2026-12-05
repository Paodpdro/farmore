import { Section, Kicker, Heading, Card, Reveal, RevealGroup, RevealItem } from "@/components/shell";

const audiences = [
  {
    name: "Farmers",
    gets: "More earned per batch, from what you already grow",
    costs: "Nothing",
  },
  {
    name: "Anchor buyers",
    who: "Hotels, caterers, central kitchens, processors",
    gets: "Spec-matched local supply, reserved for your site",
    costs: "About QAR 3,500 a site a month (estimate)",
  },
  {
    name: "Restaurants and cafés",
    gets: "Local produce matched to your menu",
    costs: "Free account, pay per order (about 8% per routed batch, estimate)",
  },
  {
    name: "Mahaseel and the Ministry",
    gets: "Batch-level loss data for the national study",
    costs: "Fund or lease the station",
  },
] as const;

export function WhoSection() {
  return (
    <Section id="who" tone="base" aria-labelledby="who-heading">
      <Reveal>
        <Kicker>Who it&rsquo;s for</Kicker>
      </Reveal>
      <Reveal delay={0.05} className="mt-3">
        <Heading id="who-heading" size="h1" text="Four groups, one batch" />
      </Reveal>

      <RevealGroup as="ul" className="mt-10 grid list-none gap-4 p-0 sm:grid-cols-2 lg:grid-cols-4">
        {audiences.map((a) => (
          <RevealItem as="li" key={a.name}>
            <Card className="flex h-full flex-col">
              <h3 className="text-lg font-semibold leading-6 text-ink">{a.name}</h3>
              <p className="fm-caption mt-1 min-h-10">{"who" in a ? a.who : "\u00a0"}</p>
              <dl className="mt-4 grid gap-4 border-t border-line pt-4">
                <div>
                  <dt className="text-sm font-medium text-ink-secondary">They get</dt>
                  <dd className="mt-1 text-[15px] leading-6 text-ink">{a.gets}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-ink-secondary">It costs</dt>
                  <dd className="mt-1 text-[15px] leading-6 text-ink">{a.costs}</dd>
                </div>
              </dl>
            </Card>
          </RevealItem>
        ))}
      </RevealGroup>

      <Reveal className="mt-6">
        <p className="text-[15px] leading-6 text-ink-secondary">Food banks receive what is left after every match.</p>
        <p className="fm-meta mt-2">Prices and the 8% fee are estimates</p>
      </Reveal>
    </Section>
  );
}
