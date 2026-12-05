import { GradeChip, type Grade } from "@/components/shell";

const routes: { grade: Grade; to: string; buyers: string }[] = [
  { grade: "fresh", to: "Hotel kitchen", buyers: "Hotels, caterers, cafés" },
  { grade: "process", to: "Sauce processor", buyers: "Sauce, paste and juice makers" },
  { grade: "compost", to: "Back to the farm", buyers: "Composting partner" },
];

const ROW = 64;
const GAP = 12;
const TOTAL = ROW * 3 + GAP * 2;
const mid = TOTAL / 2;
const centres = [0, 1, 2].map((i) => i * (ROW + GAP) + ROW / 2);

/** One batch, measured once, three possible destinations. Sample values, shown in the station's mono readout. */
export function BatchRoute() {
  return (
    <div className="grid items-center gap-6 md:grid-cols-[minmax(0,280px)_56px_minmax(0,1fr)] md:gap-0" data-testid="batch-route">
      <div className="fm-batch rounded-lg border border-line bg-surface-100 p-4 shadow-[var(--shadow-1)]">
        <div className="fm-batch-head">
          <div>
            <p className="fm-meta">Batch A-2104</p>
            <p className="fm-batch-title">Tomato, 3.1 kg</p>
          </div>
        </div>
        <dl className="fm-batch-metrics !grid-cols-2">
          <div>
            <dt>Brix</dt>
            <dd>5.8°</dd>
          </div>
          <div>
            <dt>Firmness</dt>
            <dd>7.2 N</dd>
          </div>
          <div>
            <dt>Size</dt>
            <dd>54 mm</dd>
          </div>
          <div>
            <dt>Weight</dt>
            <dd>3.1 kg</dd>
          </div>
        </dl>
        <p className="fm-meta">Sample data</p>
      </div>

      <svg
        viewBox={`0 0 56 ${TOTAL}`}
        aria-hidden="true"
        className="hidden md:block"
        width={56}
        height={TOTAL}
        preserveAspectRatio="none"
      >
        {centres.map((c, i) => (
          <path
            key={i}
            d={`M0 ${mid} C28 ${mid} 28 ${c} 56 ${c}`}
            fill="none"
            stroke="var(--sprout-green)"
            strokeWidth={2}
            strokeLinecap="round"
          />
        ))}
      </svg>

      <ul className="grid gap-3" aria-label="Where a batch can go, by grade">
        {routes.map((r) => (
          <li
            key={r.grade}
            className="flex h-16 items-center gap-4 rounded-lg border border-line bg-surface-100 px-4"
            data-testid={`route-${r.grade}`}
          >
            <GradeChip grade={r.grade} className="w-[104px] shrink-0 justify-center" />
            <div className="min-w-0">
              <p className="text-[15px] font-medium leading-5 text-ink">{r.to}</p>
              <p className="fm-caption truncate">{r.buyers}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
