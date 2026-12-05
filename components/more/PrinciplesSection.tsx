import type { ReactNode } from "react";
import { Section, Kicker, Heading, Card, Readout, RevealGroup, RevealItem, Reveal } from "@/components/shell";
import { QATAR_OUTLINE_COARSE as QATAR_OUTLINE, QATAR_BOUNDS } from "@/lib/qatar-geo-lite";

const svgProps = {
  width: 56,
  height: 56,
  viewBox: "0 0 56 56",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
} as const;

function FreeVisual() {
  return (
    <svg {...svgProps}>
      <circle cx="28" cy="28" r="18" />
      <path d="M17 39 39 17" />
      <path d="M22 24h6a3 3 0 0 1 0 6h-6" />
    </svg>
  );
}

function ChannelVisual() {
  return (
    <svg {...svgProps}>
      <rect x="4" y="22" width="14" height="12" rx="3" />
      <path d="M18 28h6M24 28c6 0 6-12 12-12M24 28h12M24 28c6 0 6 12 12 12" />
      <rect x="36" y="11" width="14" height="10" rx="3" stroke="var(--grade-fresh)" />
      <rect x="36" y="23" width="14" height="10" rx="3" stroke="var(--grade-process)" />
      <rect x="36" y="35" width="14" height="10" rx="3" stroke="var(--grade-compost)" />
    </svg>
  );
}

function ApproveVisual() {
  return (
    <svg {...svgProps}>
      <rect x="8" y="10" width="40" height="26" rx="6" />
      <path d="M16 20h16M16 27h10" />
      <circle cx="40" cy="42" r="9" />
      <path d="m36 42 3 3 5-6" />
    </svg>
  );
}

function LocalVisual() {
  const { minLng, maxLng, minLat, maxLat } = QATAR_BOUNDS;
  const w = 28;
  const h = 48;
  const px = (lng: number) => 14 + ((lng - minLng) / (maxLng - minLng)) * w;
  const py = (lat: number) => 4 + (1 - (lat - minLat) / (maxLat - minLat)) * h;
  const d = QATAR_OUTLINE.map(([lng, lat], i) => `${i ? "L" : "M"}${px(lng).toFixed(1)} ${py(lat).toFixed(1)}`).join(" ") + "Z";
  return (
    <svg {...svgProps}>
      <path d={d} />
      <circle cx={px(51.5)} cy={py(25.68)} r="3" fill="var(--brand-text)" stroke="none" />
    </svg>
  );
}

function MeasureVisual() {
  return (
    <div className="flex h-14 items-center">
      <span className="rounded-sm bg-surface-200 px-3 py-2">
        <Readout small>Brix 5.8°  54 mm</Readout>
      </span>
    </div>
  );
}

const principles: { title: string; line: string; visual: ReactNode }[] = [
  { title: "Farmers pay nothing", line: "Buyers and funders cover the cost, so every farm can join.", visual: <FreeVisual /> },
  { title: "Wrong channel, not waste", line: "One batch can have three good destinations.", visual: <ChannelVisual /> },
  { title: "Measure, don't guess", line: "Every grade comes from module readings, not a glance.", visual: <MeasureVisual /> },
  { title: "People decide", line: "The system suggests a route. The farmer approves it.", visual: <ApproveVisual /> },
  { title: "Local first", line: "Start in Al Khor and serve Qatar's own farms before anyone else's.", visual: <LocalVisual /> },
];

export function PrinciplesSection() {
  return (
    <Section id="principles" tone="base" aria-labelledby="principles-heading">
      <Reveal>
        <Kicker>Principles</Kicker>
      </Reveal>
      <Reveal delay={0.05} className="mt-3">
        <Heading id="principles-heading" size="h1" text="How we build" />
      </Reveal>
      <RevealGroup as="ul" className="mt-10 grid list-none gap-4 p-0 sm:grid-cols-2 lg:grid-cols-5">
        {principles.map((p) => (
          <RevealItem as="li" key={p.title}>
            <Card className="h-full">
              <div className="text-ink-secondary">{p.visual}</div>
              <h3 className="mt-5 text-lg font-semibold leading-6 text-ink">{p.title}</h3>
              <p className="mt-1 text-sm leading-5 text-ink-secondary">{p.line}</p>
            </Card>
          </RevealItem>
        ))}
      </RevealGroup>
    </Section>
  );
}
