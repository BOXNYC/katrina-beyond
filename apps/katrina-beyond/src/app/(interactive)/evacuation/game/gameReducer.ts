import { SECTIONS } from "./gameData";
import { INITIAL_SCENE_FLAGS } from "./types";
import type { GameView, RowState, SceneFlags, Section, Step, ToolId } from "./types";

export type Phase = "play" | "driving" | "farewell";

export type GameState = {
  sectionIndex: number;
  stepIndex: number;
  rows: Record<string, RowState>;
  scene: SceneFlags;
  phase: Phase;
  /** Number of panel lines currently shown (staggered outros reveal one by one). */
  revealed: number;
  /** True between a completion (row already green) and the advance to the next step. */
  settling: boolean;
  lastInputAt: number;
};

export type GameAction =
  | { type: "STEP_TIMEOUT" }
  | { type: "REVEAL" }
  | { type: "COMPLETE_PACK" }
  | { type: "COMPLETE_SCENE" }
  | { type: "TAP_WINDOW"; index: number }
  | { type: "ADVANCE" }
  | { type: "DRIVE_DONE" }
  | { type: "POKE"; at: number }
  | { type: "RESET"; at?: number };

const initialRows = (section: Section): Record<string, RowState> => {
  const rows: Record<string, RowState> = {};
  for (const r of section.checklist) rows[r.id] = "pending";
  for (const s of section.steps) if (s.kind === "pack" || s.kind === "scene") rows[s.rowId] = "pending";
  return rows;
};

const lineCount = (step: Step) => (step.kind === "pack" ? 0 : step.lines.length);

function enter(state: GameState, sectionIndex: number, stepIndex: number): GameState {
  const section = SECTIONS[sectionIndex];
  const step = section.steps[stepIndex];
  const rows = sectionIndex === state.sectionIndex ? { ...state.rows } : initialRows(section);
  if (step.kind === "pack" || step.kind === "scene") rows[step.rowId] = "active";
  const scene =
    section.id === "kit" && stepIndex === section.steps.length - 1 ? { ...state.scene, binInPlace: true } : state.scene;
  return {
    ...state,
    sectionIndex,
    stepIndex,
    rows,
    scene,
    phase: section.id === "end" ? "driving" : state.phase,
    revealed: step.kind === "message" && step.stagger ? Math.min(1, lineCount(step)) : lineCount(step),
    settling: false,
  };
}

function advance(state: GameState): GameState {
  const section = SECTIONS[state.sectionIndex];
  if (state.stepIndex + 1 < section.steps.length) return enter(state, state.sectionIndex, state.stepIndex + 1);
  if (state.sectionIndex + 1 < SECTIONS.length) return enter(state, state.sectionIndex + 1, 0);
  return { ...state, phase: "farewell" };
}

const base: GameState = {
  sectionIndex: -1,
  stepIndex: 0,
  rows: {},
  scene: INITIAL_SCENE_FLAGS,
  phase: "play",
  revealed: 0,
  settling: false,
  lastInputAt: 0,
};

export const initialState: GameState = enter(base, 0, 0);

const currentStep = (state: GameState) => SECTIONS[state.sectionIndex].steps[state.stepIndex];

function finishRow(state: GameState, rowId: string, scene: SceneFlags = state.scene): GameState {
  return { ...state, rows: { ...state.rows, [rowId]: "done" }, scene, settling: true };
}

const SCENE_FLAG: Partial<Record<string, keyof SceneFlags>> = {
  pet: "petInside",
  chair: "chairInside",
  flowers: "flowersInside",
  garbage: "garbageStored",
  leaves: "leavesCleared",
  drain: "drainCleared",
};

export function gameReducer(state: GameState, action: GameAction): GameState {
  const step = currentStep(state);
  switch (action.type) {
    case "STEP_TIMEOUT":
      if (state.phase !== "play" || (step.kind !== "message" && step.kind !== "alert")) return state;
      return advance(state);
    case "REVEAL":
      return state.revealed < lineCount(step) ? { ...state, revealed: state.revealed + 1 } : state;
    case "COMPLETE_PACK":
      if (state.phase !== "play" || state.settling || step.kind !== "pack") return state;
      return finishRow(state, step.rowId);
    case "COMPLETE_SCENE": {
      if (state.phase !== "play" || state.settling || step.kind !== "scene") return state;
      const key = SCENE_FLAG[step.rowId];
      return finishRow(state, step.rowId, key ? { ...state.scene, [key]: true } : state.scene);
    }
    case "TAP_WINDOW": {
      if (state.phase !== "play" || state.settling || step.kind !== "scene" || step.action !== "tap") return state;
      if (state.scene.shuttersClosed[action.index] !== false) return state;
      const shuttersClosed = state.scene.shuttersClosed.map((closed, i) => closed || i === action.index);
      const scene = { ...state.scene, shuttersClosed };
      return shuttersClosed.every(Boolean) ? finishRow(state, step.rowId, scene) : { ...state, scene };
    }
    case "ADVANCE":
      return state.settling ? advance(state) : state;
    case "DRIVE_DONE":
      return state.phase === "driving" ? { ...state, phase: "farewell" } : state;
    case "POKE":
      return { ...state, lastInputAt: action.at };
    case "RESET":
      return { ...initialState, lastInputAt: action.at ?? 0 };
  }
}

export function toView(state: GameState): GameView {
  const step = currentStep(state);
  const tool: ToolId = step.kind === "pack" ? "drag" : step.kind === "scene" ? step.tool : "tap";
  return {
    sectionIndex: state.sectionIndex,
    stepIndex: state.stepIndex,
    rows: state.rows,
    scene: state.scene,
    tool,
  };
}
