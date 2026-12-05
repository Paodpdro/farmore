import { type DemoAction, type DemoTab, type GradeId, demoBatch, sellableGrades } from "@/lib/mock-data";

/**
 * The live demo: one batch in the Farmore module, from arrival to buyers.
 * waiting → arrived → measured → graded, then each sellable grade is sent to its buyer.
 */
export type BatchPhase = "waiting" | "arrived" | "measured" | "graded";

export type Toast = { id: number; text: string };

export type DemoState = {
  tab: DemoTab;
  phase: BatchPhase;
  /** grades already sent to their buyer */
  sent: GradeId[];
  toast: Toast | null;
  playing: boolean;
  /** current walkthrough step, -1 when none */
  stepIndex: number;
  seq: number;
};

export type DemoReducerAction =
  | DemoAction
  | { type: "start" }
  | { type: "stop" }
  | { type: "setStep"; index: number }
  | { type: "dismissToast" }
  | { type: "reset" };

export const PHASE_ORDER: BatchPhase[] = ["waiting", "arrived", "measured", "graded"];
export const reached = (s: DemoState, p: BatchPhase) => PHASE_ORDER.indexOf(s.phase) >= PHASE_ORDER.indexOf(p);

/** kg sent to buyers so far = saved from waste */
export const savedKg = (s: DemoState) => sellableGrades.filter((g) => s.sent.includes(g.id)).reduce((t, g) => t + g.kg, 0);
/** sample earnings in QAR for what has been sent */
export const earnedQar = (s: DemoState) =>
  sellableGrades.filter((g) => s.sent.includes(g.id)).reduce((t, g) => t + g.kg * g.qarPerKg, 0);

/**
 * A first-time visitor lands on a graded batch with nothing sent yet, so every card is meaningful.
 * "Play walkthrough" rewinds to an empty module and replays the story.
 */
export const initialState: DemoState = {
  tab: "today",
  phase: "graded",
  sent: [],
  toast: null,
  playing: false,
  stepIndex: -1,
  seq: 0,
};

const toast = (s: DemoState, text: string) => ({ seq: s.seq + 1, toast: { id: s.seq + 1, text } });

export function reducer(s: DemoState, a: DemoReducerAction): DemoState {
  switch (a.type) {
    case "reset":
      return initialState;
    case "start":
      return { ...initialState, phase: "waiting", tab: "today", playing: true, seq: s.seq };
    case "stop":
      return { ...s, playing: false, stepIndex: -1 };
    case "setStep":
      return { ...s, stepIndex: a.index };
    case "dismissToast":
      return s.toast ? { ...s, toast: null } : s;
    case "selectTab":
      return { ...s, tab: a.tab };
    case "arrive":
      return s.phase === "waiting" ? { ...s, phase: "arrived" } : s;
    case "measure":
      return s.phase === "arrived" ? { ...s, phase: "measured" } : s;
    case "grade":
      return s.phase === "measured" ? { ...s, phase: "graded" } : s;
    case "send": {
      const g = sellableGrades.find((x) => x.id === a.grade);
      if (!g || !g.buyer || s.phase !== "graded" || s.sent.includes(g.id)) return s;
      return { ...s, sent: [...s.sent, g.id], ...toast(s, `Sent ${g.kg} kg to ${g.buyer.name}`) };
    }
    default:
      return s;
  }
}

export { demoBatch };
