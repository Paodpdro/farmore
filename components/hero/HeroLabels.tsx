import { cropLabel, establishments, heroFarm, heroForecast } from "@/lib/mock-data";
import { HUB, LABELS, SHORT_BUYER, BUYERS, type LabelSide } from "./scene-data";

const side: Record<LabelSide, string> = {
  top: "-translate-x-1/2 -translate-y-full pb-2",
  topLeft: "-translate-x-full -translate-y-full",
  right: "-translate-y-1/2 pl-3",
};

const tag =
  "block whitespace-nowrap rounded-md border border-line bg-surface-100 px-2 py-1 font-mono text-xs leading-4 text-ink-secondary";

function Body({ id }: { id: (typeof LABELS)[number]["id"] }) {
  if (id === "readout") {
    const crop = cropLabel[heroForecast.crop].plural;
    return (
      <span className="flex flex-col items-center">
        <span className="block w-[17.5rem] rounded-lg border border-line bg-surface-100 px-4 py-3 text-left shadow-[var(--shadow-1)]">
          <span className="block font-mono text-xs leading-4 text-ink-muted">{heroFarm.sensorId}</span>
          <span className="mt-2 block text-sm leading-5 text-ink-secondary">Predicted harvest</span>
          <span className="fm-readout block text-ink">
            {heroForecast.predictedKg.toLocaleString("en-US")} kg {crop} · {heroForecast.harvestInDays} days
          </span>
          <span className="mt-2 block text-sm leading-5 text-ink-secondary">Surplus</span>
          <span className="fm-readout block text-brand-text">{heroForecast.surplusKg.toLocaleString("en-US")} kg</span>
        </span>
        <span className="block h-3 w-px bg-ink-muted" />
      </span>
    );
  }
  if (id === "farm")
    return (
      <span className="flex flex-col items-end">
        <span className={tag}>{heroFarm.name}</span>
        <span className="block h-6 w-px bg-ink-muted" />
      </span>
    );
  if (id === "hub") return <span className={tag}>{HUB.name}</span>;
  return (
    <span className={`${tag} flex flex-col`}>
      <span>{establishments[SHORT_BUYER]?.name}</span>
      <span className="inline-flex items-center gap-1.5 text-ink-muted">
        <span aria-hidden="true" className="block size-1.5 rounded-full bg-warning" />
        {BUYERS[SHORT_BUYER]?.remainingText}
      </span>
    </span>
  );
}

/** Floating labels. The scene moves each wrapper to its 3D point every frame. */
export function HeroLabels({ visible }: { visible: boolean }) {
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-0 z-10 overflow-hidden ${visible ? "" : "invisible"}`}>
      {LABELS.map((L) => (
        <div key={L.id} data-label={L.id} className={`absolute left-0 top-0 ${L.id === "short" ? "max-sm:hidden" : ""}`} style={{ opacity: 0 }}>
          <div className={`flex ${side[L.side]}`}>
            <Body id={L.id} />
          </div>
        </div>
      ))}
    </div>
  );
}
