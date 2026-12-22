"use client";

import { createContext, useContext } from "react";
import type { Pt } from "./types";

/** Provided by <Stage>. Converts viewport (client) coordinates into 1920x1080 stage coordinates. */
export type StageApi = {
  /** Current CSS scale applied to the stage (stage px * scale = CSS px). */
  scale: number;
  toStage: (clientX: number, clientY: number) => Pt;
};

export const StageContext = createContext<StageApi>({
  scale: 1,
  toStage: (x, y) => ({ x, y }),
});

export const useStage = () => useContext(StageContext);
