import { Chip } from "@/components/shell";
import { SAMPLE_LABEL } from "@/lib/mock-data";

/** Sample module readings for two tomatoes from the same batch. Sample data. */
const ROWS: { label: string; a: string; b: string; same?: boolean }[] = [
  { label: "Sweetness", a: "Brix 5.4", b: "Brix 5.4", same: true },
  { label: "Firmness", a: "9.6 N", b: "9.1 N" },
  { label: "Looks", a: "Even, unmarked", b: "Blemished, uneven" },
  { label: "Buyer", a: "Restaurant · salads", b: "Hotel kitchen · cooking" },
];

function Perfect() {
  return (
    <svg viewBox="0 0 120 110" className="h-28 w-auto" aria-hidden="true" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="60" cy="62" r="42" className="fill-alert-soft stroke-alert" strokeWidth={1.25} />
      <path d="M42 46Q50 40 58 44" className="stroke-white" strokeWidth={3} opacity={0.7} />
      <path d="M60 22L52 14M60 22L68 13M60 22L48 26M60 22L72 26M60 22V10" className="stroke-primary" strokeWidth={1.5} />
    </svg>
  );
}

function Imperfect() {
  return (
    <svg viewBox="0 0 120 110" className="h-28 w-auto" aria-hidden="true" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path
        d="M58 22C80 20 102 34 101 60C100 84 84 102 60 101C38 100 22 90 20 66C18 50 28 40 34 34C40 26 46 23 58 22Z"
        className="fill-alert-soft stroke-alert"
        strokeWidth={1.25}
      />
      <path d="M44 34Q46 50 40 60" className="stroke-alert" strokeWidth={1} opacity={0.6} />
      <ellipse cx="74" cy="72" rx="6" ry="4" className="fill-sand-deep" />
      <ellipse cx="62" cy="86" rx="3.5" ry="2.5" className="fill-sand-deep" />
      <path d="M80 44L86 52L82 58" className="stroke-ink-muted" strokeWidth={1} />
      <path d="M58 22L50 14M58 22L66 13M58 22L46 27M58 22L70 25M58 22V10" className="stroke-primary" strokeWidth={1.5} />
    </svg>
  );
}

/** One "ugly but good" tomato next to a perfect one, with the same measured sweetness. */
export function TomatoCompare() {
  return (
    <figure className="rounded-lg border border-line bg-white/70 p-6 shadow-sm md:p-10">
      <div className="grid grid-cols-[auto_1fr_1fr] items-end gap-x-4 gap-y-0 sm:gap-x-8">
        <span />
        <div className="flex flex-col items-center gap-2">
          <Perfect />
          <span className="text-lg font-medium text-ink">Perfect</span>
        </div>
        <div className="flex flex-col items-center gap-2">
          <Imperfect />
          <span className="text-lg font-medium text-ink">Ugly but good</span>
        </div>
      </div>
      <dl className="mt-6 divide-y divide-line border-t border-line">
        {ROWS.map((r) => (
          <div key={r.label} className="grid grid-cols-[5.5rem_1fr_1fr] items-baseline gap-x-4 py-3 sm:grid-cols-[8rem_1fr_1fr] sm:gap-x-8">
            <dt className="text-base text-ink-muted">{r.label}</dt>
            <dd className={`text-center text-lg ${r.same ? "font-medium text-primary" : "text-ink"}`}>{r.a}</dd>
            <dd className={`text-center text-lg ${r.same ? "font-medium text-primary" : "text-ink"}`}>{r.b}</dd>
          </div>
        ))}
      </dl>
      <figcaption className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <span className="font-display text-[clamp(1.5rem,2.5vw,2rem)] leading-tight text-ink">
          Same nutrition. <em className="font-normal italic text-primary">Different buyer.</em>
        </span>
        <Chip tone="neutral">{SAMPLE_LABEL}</Chip>
      </figcaption>
    </figure>
  );
}
