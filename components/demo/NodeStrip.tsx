"use client";

import { StatusChip } from "@/components/shell";
import { NODES } from "./sim";
import { nodeStatus, type DemoState } from "./state";

/** Sensor state per field node. Every reading is in the Log tab. */
export function NodeStrip({ state }: { state: DemoState }) {
  return (
    <section aria-labelledby="demo-nodes-title" className="fm-card" style={{ padding: "10px 14px" }} data-testid="demo-nodes">
      <h3 id="demo-nodes-title" className="m-0 text-base font-semibold leading-6 text-ink">
        Field nodes
      </h3>
      <ul className="m-0 mt-1 flex list-none flex-col gap-1 p-0">
        {NODES.map((n, i) => {
          const st = nodeStatus(state, i);
                  return (
            <li key={n.id} className="flex items-center justify-between gap-2" data-testid={`demo-node-${n.id}`}>
              <p className="m-0 min-w-0 truncate text-sm font-medium text-ink">
                {n.farmName.split(" ").slice(0, 2).join(" ")}{" "}
                <span className="fm-meta" style={st.note ? { color: "var(--warning)" } : undefined}>
                  {st.note ?? n.id}
                </span>
              </p>
              <StatusChip status={st.state === "ok" ? "ok" : st.state === "warning" ? "warning" : "plain"}>{st.label}</StatusChip>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
