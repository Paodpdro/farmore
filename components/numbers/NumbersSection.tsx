"use client";

import { Bar, BarChart, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Button, Chip, CountUp, Eyebrow, Heading, Reveal, RevealGroup, RevealItem, Section, useMotionPaused } from "@/components/shell";
import { TooltipBox } from "@/components/charts/ChartTooltip";
import { useInViewOnce } from "@/components/charts/useInViewOnce";
import { useDemoStore } from "@/components/demo/store";
import { allMatches, isCommitted, surplusOf } from "@/components/demo/state";
import { colors, semantic } from "@/lib/tokens";
import { SAMPLE_LABEL, cropEmoji, establishmentById, farms } from "@/lib/mock-data";
import { qatarStats, vegSelfSufficiency, type Source } from "@/lib/stats";

/* ---------- Part A: Qatar, sourced ---------- */

function SourceNote({ source, n }: { source: Source; n: number }) {
  return (
    <p className="mt-3 text-xs leading-snug text-ink-muted">
      <sup className="mr-0.5">{n}</sup>
      Source:{" "}
      <a href={source.href} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-ink">
        {source.label}
      </a>
    </p>
  );
}

function StatTile({ stat, n }: { stat: (typeof qatarStats)[number]; n: number }) {
  if (stat.value === null || !stat.source) {
    return (
      <div className="flex h-full flex-col rounded-lg border border-dashed border-ink-muted/50 p-6">
        <p className="font-display text-3xl leading-tight text-ink-muted">[STAT — source needed]</p>
        <p className="mt-3 text-lg text-ink-muted">{stat.caption}</p>
      </div>
    );
  }
  return (
    <div className="group flex h-full flex-col rounded-lg border border-line bg-white/70 p-6 transition-colors hover:border-primary/50 hover:bg-white">
      <p className="font-display text-[clamp(3rem,5vw,4rem)] leading-none text-ink">
        {stat.prefix}
        <CountUp value={stat.value} decimals={stat.decimals} />
        <span className="text-[0.6em]">{stat.suffix}</span>
      </p>
      <p className="mt-3 text-lg leading-snug text-ink">{stat.caption}</p>
      <div className="mt-auto">
        <SourceNote source={stat.source} n={n} />
      </div>
    </div>
  );
}

type VegRow = { label: string; pct: number; kind: "now" | "target" };

function VegChart() {
  const [ref, seen] = useInViewOnce<HTMLDivElement>();
  const paused = useMotionPaused();
  const { current, target, source } = vegSelfSufficiency;
  const data: VegRow[] = [
    { label: `${current.year}`, pct: current.pct, kind: "now" },
    { label: `${target.year} target`, pct: target.pct, kind: "target" },
  ];
  return (
    <figure className="rounded-lg border border-line bg-white/70 p-6">
      <figcaption>
        <p className="font-display text-2xl leading-tight text-ink">Vegetables grown in Qatar</p>
        <p className="mt-1 text-lg text-ink-muted">Share of vegetables eaten in Qatar that are grown locally.</p>
      </figcaption>
      <div
        ref={ref}
        className="mt-4 h-44"
        role="img"
        aria-label={`Vegetable self-sufficiency: ${current.pct}% in ${current.year}, with a target of ${target.pct}% by ${target.year}.`}
      >
        {seen ? (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} layout="vertical" margin={{ top: 4, right: 48, bottom: 4, left: 8 }} barCategoryGap={18}>
              <XAxis type="number" domain={[0, 100]} hide />
              <YAxis type="category" dataKey="label" width={96} tickLine={false} axisLine={false} tick={{ fill: colors.ink, fontSize: 15 }} />
              <Tooltip
                cursor={{ fill: colors.bgDeep }}
                content={({ active, payload }) =>
                  active && payload?.length ? (
                    <TooltipBox title={(payload[0].payload as VegRow).label}>
                      {(payload[0].payload as VegRow).pct}% grown locally
                    </TooltipBox>
                  ) : null
                }
              />
              <Bar
                dataKey="pct"
                radius={[0, 8, 8, 0]}
                background={{ fill: colors.bgDeep, radius: 8 }}
                isAnimationActive={!paused}
                animationDuration={1100}
                label={{ position: "right", fill: colors.ink, fontSize: 16, formatter: (v: unknown) => `${v}%` }}
              >
                {data.map((d) => (
                  <Cell key={d.kind} fill={d.kind === "now" ? semantic.flow : colors.primarySoft} stroke={d.kind === "target" ? semantic.flow : "none"} strokeDasharray="4 3" />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        ) : null}
      </div>
      <SourceNote source={source} n={qatarStats.filter((s) => s.source).length + 1} />
    </figure>
  );
}

/* ---------- Part B: the demo, live ---------- */

type FarmRow = { name: string; emoji: string; surplus: number; rescued: number };

/** Farm names wrap onto two lines under each bar pair so neighbours never collide. */
function FarmTick({ x = 0, y = 0, payload }: { x?: number; y?: number; payload?: { value: string } }) {
  const words = (payload?.value ?? "").split(" ");
  const lines = words.length > 1 ? [words.slice(0, -1).join(" "), words[words.length - 1]] : words;
  return (
    <text x={x} y={y + 14} textAnchor="middle" fill={colors.inkMuted} fontSize={13}>
      {lines.map((l, i) => (
        <tspan key={i} x={x} dy={i === 0 ? 0 : 16}>
          {l}
        </tspan>
      ))}
    </text>
  );
}
const DEST = [
  { key: "Restaurants & cafés", types: ["restaurant", "cafe"], color: semantic.surplus },
  { key: "Hotels", types: ["hotel"], color: colors.sea },
  { key: "Food banks", types: ["food_bank"], color: semantic.flow },
] as const;

function DemoCharts() {
  const { state, dispatch } = useDemoStore();
  const paused = useMotionPaused();
  const [ref, seen] = useInViewOnce<HTMLDivElement>();
  const committed = allMatches(state).filter(isCommitted);

  const farmRows: FarmRow[] = farms
    .map((f) => ({
      name: f.name.replace(/ (Farm|Growers|Fields)$/, ""),
      emoji: cropEmoji[f.crop],
      surplus: surplusOf(state, f.id),
      rescued: committed.filter((m) => m.farmId === f.id).reduce((s, m) => s + m.kg, 0),
    }))
    .filter((r) => r.surplus > 0);

  const dest = DEST.map((d) => ({
    name: d.key,
    color: d.color,
    kg: committed
      .filter((m) => (d.types as readonly string[]).includes(establishmentById(m.establishmentId).type))
      .reduce((s, m) => s + m.kg, 0),
  }));
  const totalRescued = dest.reduce((s, d) => s + d.kg, 0);
  const totalSurplus = farmRows.reduce((s, r) => s + r.surplus, 0);

  const goToMarketplace = () => {
    dispatch({ type: "stop" });
    dispatch({ type: "selectTab", tab: "marketplace" });
    document.getElementById("demo")?.scrollIntoView({ behavior: paused ? "auto" : "smooth" });
  };

  return (
    <div ref={ref}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Chip tone="neutral" dot className="border border-line bg-white/80">{SAMPLE_LABEL}</Chip>
          <p className="mt-3 font-display text-3xl leading-tight text-ink">What the demo shows</p>
          <p className="mt-1 max-w-[52ch] text-lg text-ink-muted">These charts read the live demo. Accept a match and watch them move.</p>
        </div>
        <Button variant="secondary" onClick={goToMarketplace}>Accept a match in the demo ↑</Button>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <figure className="rounded-lg border border-line bg-white/70 p-6">
          <figcaption className="flex flex-wrap items-baseline justify-between gap-2">
            <span className="font-display text-2xl text-ink">Surplus vs. rescued, per farm</span>
            <span className="text-lg text-ink-muted">
              <CountUp value={totalRescued} /> of {totalSurplus.toLocaleString("en-US")} kg rescued
            </span>
          </figcaption>
          <div className="mt-4 h-72" role="img" aria-label={`Bar chart. ${farmRows.map((r) => `${r.name}: ${r.surplus} kg surplus, ${r.rescued} kg rescued`).join("; ")}.`}>
            {seen ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={farmRows} margin={{ top: 8, right: 8, bottom: 0, left: -8 }} barGap={3}>
                  <XAxis dataKey="name" tickLine={false} axisLine={{ stroke: colors.line }} tick={<FarmTick />} interval={0} height={48} />
                  <YAxis tickLine={false} axisLine={false} tick={{ fill: colors.inkMuted, fontSize: 13 }} unit=" kg" width={64} />
                  <Tooltip
                    cursor={{ fill: colors.bgDeep }}
                    content={({ active, payload }) => {
                      if (!active || !payload?.length) return null;
                      const r = payload[0].payload as FarmRow;
                      return (
                        <TooltipBox title={`${r.emoji} ${r.name}`}>
                          <p>{r.surplus} kg surplus</p>
                          <p>{r.rescued} kg rescued ({r.surplus ? Math.round((r.rescued / r.surplus) * 100) : 0}%)</p>
                        </TooltipBox>
                      );
                    }}
                  />
                  <Legend verticalAlign="top" align="right" height={28} iconType="circle" wrapperStyle={{ fontSize: 14, color: colors.ink }} />
                  <Bar name="Surplus" dataKey="surplus" fill={semantic.surplus} radius={[6, 6, 0, 0]} isAnimationActive={!paused} />
                  <Bar name="Rescued" dataKey="rescued" fill={semantic.flow} radius={[6, 6, 0, 0]} isAnimationActive={!paused} />
                </BarChart>
              </ResponsiveContainer>
            ) : null}
          </div>
        </figure>

        <figure className="rounded-lg border border-line bg-white/70 p-6">
          <figcaption className="font-display text-2xl text-ink">Where rescued food went</figcaption>
          <div className="relative mt-2 h-56" role="img" aria-label={`Donut chart. ${dest.map((d) => `${d.name}: ${d.kg} kg`).join("; ")}.`}>
            {seen ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Tooltip
                    content={({ active, payload }) =>
                      active && payload?.length ? (
                        <TooltipBox title={String(payload[0].name)}>
                          {payload[0].value} kg ({totalRescued ? Math.round((Number(payload[0].value) / totalRescued) * 100) : 0}%)
                        </TooltipBox>
                      ) : null
                    }
                  />
                  <Pie
                    data={dest.filter((d) => d.kg > 0)}
                    dataKey="kg"
                    nameKey="name"
                    innerRadius="62%"
                    outerRadius="92%"
                    paddingAngle={2}
                    stroke="none"
                    isAnimationActive={!paused}
                  >
                    {dest
                      .filter((d) => d.kg > 0)
                      .map((d) => (
                        <Cell key={d.name} fill={d.color} />
                      ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            ) : null}
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-display text-4xl leading-none text-ink"><CountUp value={totalRescued} /></span>
              <span className="text-sm text-ink-muted">kg rescued</span>
            </div>
          </div>
          <ul className="mt-3 space-y-1.5 text-lg">
            {dest.map((d) => (
              <li key={d.name} className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-2 text-ink">
                  <span aria-hidden="true" className="size-3 rounded-full" style={{ background: d.color }} />
                  {d.name}
                </span>
                <span className="tabular-nums text-ink-muted">{d.kg} kg</span>
              </li>
            ))}
          </ul>
        </figure>
      </div>
    </div>
  );
}

/* ---------- Section ---------- */

export function NumbersSection() {
  return (
    <Section id="numbers" aria-labelledby="numbers-heading">
      <Reveal>
        <Eyebrow number="03">By the numbers</Eyebrow>
        <Heading id="numbers-heading" className="mt-5 max-w-[20ch]" text="The gap between farm and kitchen." emphasis="kitchen." />
      </Reveal>

      <RevealGroup as="ul" className="mt-12 grid list-none gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {qatarStats.map((s, i) => (
          <RevealItem as="li" key={s.id}>
            <StatTile stat={s} n={i + 1} />
          </RevealItem>
        ))}
      </RevealGroup>

      <Reveal className="mt-5">
        <VegChart />
      </Reveal>

      <div className="mt-20 border-t border-line pt-14 md:mt-24 md:pt-16">
        <DemoCharts />
      </div>
    </Section>
  );
}
