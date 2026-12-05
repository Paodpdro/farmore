"use client";

import type { Dispatch } from "react";
import { Button, StatusChip } from "@/components/shell";
import { DEMO_SAMPLE_CHIP } from "@/lib/mock-data";
import { PauseIcon, PlayIcon, ResetIcon } from "./ui";
import { clockAt, elapsedAt, fmt } from "./sim";
import type { Action, DemoState } from "./state";

const SPEEDS = [1, 4] as const;

export function ControlBar({
  state,
  dispatch,
  holdReason,
  onRun,
  caption,
}: {
  state: DemoState;
  dispatch: Dispatch<Action>;
  holdReason: "offscreen" | "motion" | null;
  /** Starts the run with the guided walkthrough. */
  onRun: () => void;
  caption: string;
}) {
  const { phase } = state;
  const active = phase === "running" || phase === "paused";
  const held = phase === "running" && holdReason !== null;
  const statusWord =
    phase === "idle" ? "Ready" : phase === "complete" ? "Complete" : phase === "paused" || held ? "Paused" : "Live";
  const statusTone = phase === "running" && !held ? "ok" : phase === "complete" ? "neutral" : "plain";
  const heldNote = held ? (holdReason === "motion" ? "site motion is paused" : "off screen") : null;

  return (
    <div className="fm-card" style={{ padding: "12px 16px" }}>
      <div className="flex flex-wrap items-center gap-3">
        <Button
          variant="primary"
          icon={<PlayIcon />}
          disabled={active}
          title={active ? "The day is running: pause or reset it" : undefined}
          onClick={onRun}
          id="demo-run"
          data-testid="demo-run"
        >
          {phase === "complete" ? "Run again" : "Run harvest day"}
        </Button>
        {phase === "paused" ? (
          <Button icon={<PlayIcon />} onClick={() => dispatch({ type: "resume" })} data-testid="demo-resume">
            Resume
          </Button>
        ) : (
          <Button
            icon={<PauseIcon />}
            disabled={phase !== "running"}
            title={phase !== "running" ? "Pause is available while the day runs" : undefined}
            onClick={() => dispatch({ type: "pause" })}
            data-testid="demo-pause"
          >
            Pause
          </Button>
        )}
        <div role="group" aria-label="Simulation speed" className="flex items-center gap-1">
          {SPEEDS.map((s) => (
            <Button
              key={s}
              variant={state.speed === s ? "secondary" : "ghost"}
              aria-pressed={state.speed === s}
              onClick={() => dispatch({ type: "speed", speed: s })}
              className={state.speed === s ? "!border-[var(--brand-text)] !text-brand-text" : ""}
            >
              {s}×
            </Button>
          ))}
        </div>
        <Button
          variant="ghost"
          icon={<ResetIcon />}
          disabled={phase === "idle"}
          title={phase === "idle" ? "Nothing to reset yet" : undefined}
          onClick={() => dispatch({ type: "reset" })}
          data-testid="demo-reset"
        >
          Reset
        </Button>

        <div className="ml-auto flex flex-wrap items-center gap-3">
          <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-ink-secondary">
            <button
              type="button"
              role="switch"
              aria-checked={state.auto}
              aria-label="Auto-route best matches"
              data-testid="demo-auto"
              onClick={() => dispatch({ type: "auto", on: !state.auto })}
              className="relative h-5 w-9 shrink-0 rounded-full border border-line-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus)]"
              style={{ background: state.auto ? "var(--action)" : "var(--surface-200)", transition: "background-color 150ms cubic-bezier(0.22,1,0.36,1)" }}
            >
              <span
                aria-hidden="true"
                className="absolute top-[1px] left-[1px] h-4 w-4 rounded-full"
                style={{
                  background: state.auto ? "var(--on-action)" : "var(--ink-muted)",
                  transform: state.auto ? "translateX(16px)" : "none",
                  transition: "transform 150ms cubic-bezier(0.22,1,0.36,1)",
                }}
              />
            </button>
            <span aria-hidden="true">Auto-route best matches</span>
          </label>
          <StatusChip status="plain">{DEMO_SAMPLE_CHIP}</StatusChip>
        </div>
      </div>

      <p className="fm-meta mt-2 flex flex-wrap items-center gap-x-3 gap-y-1" data-testid="demo-status" style={{ color: "var(--ink-secondary)" }}>
        <StatusChip status={statusTone}>{statusWord}</StatusChip>
        <span>{clockAt(state.tick)}</span>
        <span>{phase === "idle" ? "starts 06:00" : `${elapsedAt(state.tick)} elapsed`}</span>
        <span>{fmt(state.readings.length)} readings</span>
        <span>Al Khor hub · Station 02</span>
        {heldNote ? <span>Holding: {heldNote}</span> : null}
      </p>
      <p className="fm-meta mt-1 min-h-4" aria-live="polite" data-testid="demo-caption" style={{ color: "var(--ink)" }}>
        {caption || (phase === "idle" ? "Run harvest day plays a short walkthrough. Click anywhere to take over" : "")}
      </p>
    </div>
  );
}
