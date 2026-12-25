"use client";

import { useCallback, useEffect, useReducer, useRef } from "react";
import { IDLE_RESET_MS, SECTIONS, SETTLE_MS } from "./gameData";
import { gameReducer, initialState, toView } from "./gameReducer";
import type { Phase } from "./gameReducer";
import type { GameView, Section, Step } from "./types";

export type Game = {
  section: Section;
  step: Step;
  sectionIndex: number;
  stepIndex: number;
  view: GameView;
  phase: Phase;
  revealed: number;
  completePack(): void;
  completeScene(): void;
  tapWindow(i: number): void;
  driveDone(): void;
  poke(): void;
  reset(): void;
};

/** `onReset` fires when the hook itself resets (farewell end, idle timeout), not on manual `reset()`. */
/** While `active` is false the game sits on its first step and runs no timers (the BEGIN screen). */
export function useGame(onReset?: () => void, active = true): Game {
  const onResetRef = useRef(onReset);
  useEffect(() => {
    onResetRef.current = onReset;
  });
  const [state, dispatch] = useReducer(gameReducer, initialState);
  const { sectionIndex, stepIndex, phase, settling, revealed, lastInputAt } = state;
  const section = SECTIONS[sectionIndex];
  const step = section.steps[stepIndex];

  useEffect(() => {
    if (!active || phase === "driving" || (step.kind !== "message" && step.kind !== "alert")) return;
    const t = setTimeout(() => {
      if (phase === "farewell") {
        dispatch({ type: "RESET", at: Date.now() });
        onResetRef.current?.();
      } else dispatch({ type: "STEP_TIMEOUT" });
    }, step.holdMs);
    return () => clearTimeout(t);
  }, [active, phase, step]);

  useEffect(() => {
    if (!active || phase !== "play" || step.kind !== "message" || !step.stagger || revealed >= step.lines.length) return;
    const t = setTimeout(() => dispatch({ type: "REVEAL" }), step.stagger);
    return () => clearTimeout(t);
  }, [active, phase, step, revealed]);

  useEffect(() => {
    if (!active || phase !== "play" || step.kind !== "scene" || step.action !== "none") return;
    const t = setTimeout(() => dispatch({ type: "COMPLETE_SCENE" }), step.autoCompleteMs ?? 5000);
    return () => clearTimeout(t);
  }, [active, phase, step]);

  useEffect(() => {
    if (!settling) return;
    const t = setTimeout(() => dispatch({ type: "ADVANCE" }), SETTLE_MS);
    return () => clearTimeout(t);
  }, [settling]);

  useEffect(() => {
    if (!active || phase !== "play") return;
    const t = setTimeout(() => {
      dispatch({ type: "RESET", at: Date.now() });
      onResetRef.current?.();
    }, IDLE_RESET_MS);
    return () => clearTimeout(t);
  }, [active, phase, lastInputAt, sectionIndex, stepIndex]);

  const completePack = useCallback(() => dispatch({ type: "COMPLETE_PACK" }), []);
  const completeScene = useCallback(() => dispatch({ type: "COMPLETE_SCENE" }), []);
  const tapWindow = useCallback((i: number) => dispatch({ type: "TAP_WINDOW", index: i }), []);
  const driveDone = useCallback(() => dispatch({ type: "DRIVE_DONE" }), []);
  const poke = useCallback(() => dispatch({ type: "POKE", at: Date.now() }), []);
  const reset = useCallback(() => dispatch({ type: "RESET", at: Date.now() }), []);

  return {
    section,
    step,
    sectionIndex,
    stepIndex,
    view: toView(state),
    phase,
    revealed,
    completePack,
    completeScene,
    tapWindow,
    driveDone,
    poke,
    reset,
  };
}
