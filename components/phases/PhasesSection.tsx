import { Section, Eyebrow, Heading, Lede, Card, Chip, ChapterNumber, Button, RevealGroup, RevealItem } from "@/components/shell";
import { cropLabel, heroFarm, heroForecast } from "@/lib/mock-data";
import { ForecastMini } from "./ForecastMini";
import { ConnectArt, connectLine } from "./ConnectArt";
import { LoopDiagram } from "./LoopDiagram";

const caption = `${heroFarm.name} · ${heroForecast.predictedKg.toLocaleString("en-US")} kg ${cropLabel[heroFarm.crop].plural} predicted · ${Math.round(
  heroForecast.confidence * 100,
)}% confidence`;

const numberCls = "w-fit bg-primary-soft pr-4";

export function PhasesSection() {
  return (
    <Section id="model" tone="sage" aria-labelledby="model-heading">
      <Eyebrow number="04">The model</Eyebrow>
      <Heading id="model-heading" text="Predict. Connect. Close the loop." emphasis="Close the loop." className="mt-5 max-w-[18ch]" />
      <p className="sr-only">Three phases: predict yield, connect surplus to shortage, and return organic waste to farms as compost.</p>
      <Lede className="mt-5">From one sensor reading to a full circle of food, in three steps.</Lede>

      <RevealGroup as="ul" className="relative mt-14 grid gap-10 lg:grid-cols-4 lg:gap-6">
        <span aria-hidden="true" className="absolute bottom-4 left-[22px] top-4 w-px bg-line lg:hidden" />
        <span aria-hidden="true" className="absolute left-0 right-0 top-[30px] hidden h-px bg-line lg:block" />

        <RevealItem as="li" className="relative lg:col-span-2">
          <ChapterNumber n={1} className={numberCls} />
          <Card tone="plain" className="mt-4 h-full">
            <div className="flex flex-wrap items-center gap-3">
              <Heading as="h3" size="md" text="Predict" />
              <Chip tone="healthy" dot>
                Live now · see demo above
              </Chip>
            </div>
            <p className="mt-3 max-w-[48ch] text-ink-muted">
              Sensors in the soil feed a yield forecast, so farmers know what is coming days before harvest.
            </p>
            <div className="mt-6">
              <ForecastMini />
            </div>
            <p className="mt-3 text-sm text-ink-muted">{caption}</p>
            <Button variant="ghost" href="#demo" className="-ml-4 mt-2">
              See it in the live demo ↑
            </Button>
          </Card>
        </RevealItem>

        <RevealItem as="li" className="relative">
          <ChapterNumber n={2} className={numberCls} />
          <Card tone="plain" className="mt-4 h-full">
            <Heading as="h3" size="md" text="Connect" />
            <div className="mt-2">
              <Chip tone="info">In pilot</Chip>
            </div>
            <p className="mt-3 text-ink-muted">Surplus meets shortage. Extra harvest goes to kitchens that need it.</p>
            <div className="mt-6">
              <ConnectArt />
            </div>
            <p className="mt-3 text-sm font-medium text-ink">{connectLine}</p>
          </Card>
        </RevealItem>

        <RevealItem as="li" className="relative">
          <ChapterNumber n={3} className={numberCls} />
          <Card tone="plain" className="mt-4 h-full">
            <Heading as="h3" size="md" text="Close the loop" />
            <div className="mt-2">
              <Chip tone="neutral">Next</Chip>
            </div>
            <p className="mt-3 text-ink-muted">Kitchen organic waste returns to farms as compost.</p>
            <div className="mt-6">
              <LoopDiagram />
            </div>
          </Card>
        </RevealItem>
      </RevealGroup>
    </Section>
  );
}
