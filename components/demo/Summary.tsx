"use client";

import { forwardRef, useState, type Dispatch } from "react";
import { Button, GradeChip } from "@/components/shell";
import { demoGradeLabel, type DemoGrade } from "@/lib/mock-data";
import { CopyIcon, DownloadIcon, PlayIcon, copyText, downloadText } from "./ui";
import { fmt } from "./sim";
import { csvText, summaryText, totals, type Action, type DemoState } from "./state";

const GRADES: DemoGrade[] = ["fresh", "process", "compost"];
const GRADE_VAR: Record<DemoGrade, string> = {
  fresh: "var(--grade-fresh)",
  process: "var(--grade-process)",
  compost: "var(--grade-compost)",
};

/** Shown when the day ends. The paragraph is built from the simulated numbers, not written by hand. */
export const Summary = forwardRef<HTMLHeadingElement, { state: DemoState; dispatch: Dispatch<Action> }>(function Summary({ state, dispatch }, ref) {
  const [note, setNote] = useState("");
  const t = totals(state);
  const text = summaryText(state);

  async function onCopy() {
    const ok = await copyText(text);
    setNote(ok ? "Summary copied" : "Copy failed, select the text instead");
  }
  function onDownload() {
    downloadText("farmore-harvest-day-sample.csv", csvText(state));
    setNote("CSV downloaded");
  }

  return (
    <section aria-labelledby="demo-summary-title" className="fm-card" style={{ padding: "16px 20px" }} data-testid="demo-summary">
      <h3 id="demo-summary-title" ref={ref} tabIndex={-1} className="m-0 text-xl font-medium leading-7 text-ink outline-none">
        Harvest day complete
      </h3>
      <p className="mt-3 max-w-[48rem] text-base leading-6 text-ink-secondary" data-testid="demo-summary-text">
        {text}
      </p>

      {t.gradedKg > 0 ? (
        <div className="mt-4 max-w-[48rem]">
          <div className="flex h-3 overflow-hidden rounded-sm bg-surface-200" role="img" aria-label={GRADES.map((g) => `${demoGradeLabel[g]} ${fmt(t.gradedByGrade[g])} kg`).join(", ")}>
            {GRADES.map((g) => (
              <div key={g} style={{ width: `${(t.gradedByGrade[g] / t.gradedKg) * 100}%`, background: GRADE_VAR[g] }} />
            ))}
          </div>
          <ul className="m-0 mt-2 flex list-none flex-wrap gap-x-4 gap-y-2 p-0">
            {GRADES.map((g) => (
              <li key={g} className="flex items-center gap-2">
                <GradeChip grade={g} />
                <span className="fm-readout">{fmt(t.gradedByGrade[g])} kg</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Button icon={<CopyIcon />} onClick={onCopy} data-testid="demo-copy">
          Copy summary
        </Button>
        <Button icon={<DownloadIcon />} onClick={onDownload} data-testid="demo-csv">
          Download CSV
        </Button>
        <Button variant="primary" icon={<PlayIcon />} onClick={() => dispatch({ type: "start" })}>
          Run again
        </Button>
        <Button variant="ghost" onClick={() => dispatch({ type: "review", on: true })}>
          Review the day
        </Button>
        <p className="fm-caption m-0" role="status">
          {note}
        </p>
      </div>
      <p className="fm-caption mt-3">Sample data · QAR figures are estimates against an illustrative auction price</p>
    </section>
  );
});
