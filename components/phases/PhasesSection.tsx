"use client";

import { useId, useState, type ReactNode } from "react";
import { motion } from "framer-motion";
import { Section, Kicker, Heading, Lede, StatusChip, useMotionPaused } from "@/components/shell";
import { HARDWARE_PARTS } from "@/components/hardware";
import { motion as tokens } from "@/lib/tokens";
import { FieldNodeDrawing, GradingStationDrawing } from "./drawings";
import { HardwareViewer } from "./HardwareViewer";
import { PartsList, useHighlight } from "./PartsList";
import { ForecastMini } from "./ForecastMini";
import { BatchRoute } from "./BatchRoute";
import { LoopDiagram } from "./LoopDiagram";

type PhaseId = "monitor" | "match" | "loop";

const phases: { id: PhaseId; step: string; title: string; line: string; tag: string; tagStatus: "ok" | "plain" }[] = [
  { id: "monitor", step: "01", title: "Monitor", line: "Field nodes show the surplus days before harvest", tag: "In the live demo", tagStatus: "ok" },
  { id: "match", step: "02", title: "Match", line: "The station grades each batch and the network routes it", tag: "Pilot hub, Al Khor", tagStatus: "plain" },
  { id: "loop", step: "03", title: "Loop", line: "Organic waste returns to farms as compost", tag: "Next, not in the pilot", tagStatus: "plain" },
];

function CardVisual({ id }: { id: PhaseId }) {
  if (id === "monitor") return <FieldNodeDrawing className="h-full w-auto" />;
  if (id === "match") return <GradingStationDrawing className="h-full w-auto" />;
  return <LoopDiagram className="h-full w-auto" />;
}

export function PhasesSection() {
  const [open, setOpen] = useState<PhaseId>("monitor");
  const [touched, setTouched] = useState(false);
  const paused = useMotionPaused();
  const panelId = useId();

  const select = (id: PhaseId) => {
    setTouched(true);
    setOpen(id);
  };
  const current = phases.find((p) => p.id === open)!;

  return (
    <Section id="model" tone="base" aria-labelledby="model-heading">
      <Kicker>How it works</Kicker>
      <Heading id="model-heading" size="display" text="Monitor, grade, route" className="mt-3 max-w-[18ch]" />
      <Lede className="mt-4">Two devices and one network, in three steps. Open a step to see it.</Lede>

      <ul className="mt-10 grid gap-4 md:grid-cols-3" data-testid="phase-cards">
        {phases.map((p) => {
          const selected = p.id === open;
          return (
            <li key={p.id} className="flex">
              <button
                type="button"
                aria-expanded={selected}
                aria-controls={`${panelId}-${p.id}`}
                data-testid={`phase-${p.id}`}
                onClick={() => select(p.id)}
                className={`group flex w-full cursor-pointer flex-col gap-3 rounded-lg border bg-surface-100 p-5 text-left transition-[border-color,background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus ${
                  selected ? "border-action shadow-[inset_0_0_0_1px_var(--action)]" : "border-line shadow-[var(--shadow-1)] hover:border-line-strong"
                }`}
              >
                <span className="flex items-center justify-between gap-3">
                  <span className="fm-meta">Step {p.step}</span>
                  <StatusChip status={p.tagStatus}>{p.tag}</StatusChip>
                </span>
                <span className="flex h-28 items-center justify-center rounded-sm bg-surface-200 py-3 transition-colors duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:bg-surface-0" aria-hidden="true">
                  <CardVisual id={p.id} />
                </span>
                <span className="block">
                  <span className="block text-lg font-semibold leading-6 text-ink">{p.title}</span>
                  <span className="mt-1 block text-[15px] leading-5 text-ink-secondary">{p.line}</span>
                </span>
                <span className={`mt-auto flex items-center gap-1.5 text-sm font-medium leading-5 ${selected ? "text-brand-text" : "text-ink-secondary group-hover:text-ink"}`}>
                  {selected ? "Open below" : "Open"}
                  <svg
                    viewBox="0 0 16 16"
                    width={16}
                    height={16}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.5}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    className={`transition-transform duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] ${selected ? "rotate-90" : "group-hover:translate-x-0.5"}`}
                  >
                    <path d="M6 3l5 5-5 5" />
                  </svg>
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <motion.div
        key={open}
        id={`${panelId}-${open}`}
        role="region"
        aria-labelledby={`${panelId}-${open}-title`}
        data-testid={`phase-panel-${open}`}
        initial={touched && !paused ? { opacity: 0, y: 8 } : false}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: tokens.base, ease: tokens.ease }}
        className="mt-4 rounded-xl border border-line bg-surface-100 p-5 shadow-[var(--shadow-1)] md:p-8"
      >
        <h3 id={`${panelId}-${open}-title`} className="sr-only">
          {current.title}
        </h3>
        {open === "monitor" ? <MonitorDetail /> : open === "match" ? <MatchDetail /> : <LoopDetail />}
      </motion.div>
    </Section>
  );
}

function Detail({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <p className="text-xl font-medium leading-7 text-ink">{title}</p>
      <div className="mt-6">{children}</div>
    </div>
  );
}

function HardwareBlock({ device }: { device: "field-node" | "grading-station" }) {
  const { highlight, setHover, pinned, togglePin } = useHighlight();
  const station = device === "grading-station";
  const parts = station ? HARDWARE_PARTS.gradingStation : HARDWARE_PARTS.fieldNode;
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-8">
      <HardwareViewer
        device={device}
        highlight={highlight}
        onPart={setHover}
        label={
          station
            ? "The grading station: a tray on a load cell, an overhead camera, a refractometer, a firmness probe and a screen."
            : "The field node: a soil probe, a sealed enclosure with a gas vent, a solar panel, an antenna and a status light."
        }
      />
      <PartsList
        parts={parts}
        highlight={highlight}
        pinned={pinned}
        onHover={setHover}
        onToggle={togglePin}
        name={station ? "Grading station parts" : "Field node parts"}
      />
    </div>
  );
}

function MonitorDetail() {
  return (
    <Detail title="A sensor stake in each greenhouse row">
      <HardwareBlock device="field-node" />
      <div className="mt-8 border-t border-line pt-8">
        <ForecastMini />
      </div>
    </Detail>
  );
}

function MatchDetail() {
  return (
    <Detail title="One station per hub, 20 to 30 farms">
      <HardwareBlock device="grading-station" />
      <div className="mt-8 border-t border-line pt-8">
        <p className="mb-5 text-sm font-medium leading-5 text-ink-secondary">One batch, measured once, matched to the buyer who needs it</p>
        <BatchRoute />
        <p className="mt-6 max-w-[48ch] text-base leading-6 text-ink-secondary">
          Grade is decided today on size and looks. Nothing on sugar or firmness.
        </p>
        <p className="fm-meta mt-1">Source: Mahaseel technical specifications</p>
      </div>
    </Detail>
  );
}

function LoopDetail() {
  return (
    <Detail title="Compost goes back to the farms">
      <div className="grid items-center gap-8 md:grid-cols-[minmax(0,320px)_minmax(0,1fr)] md:gap-12">
        <LoopDiagram className="mx-auto h-auto w-full max-w-[320px]" />
        <div>
          <p className="text-base leading-6 text-ink">Outlets earn credits per verified tonne. Farms buy compost at a discount.</p>
          <p className="mt-3 text-base leading-6 text-ink-secondary">
            Farmore keeps the ledger. Composting partners do the processing.
          </p>
          <div className="mt-5">
            <StatusChip status="plain">Not promised for the pilot</StatusChip>
          </div>
        </div>
      </div>
    </Detail>
  );
}
