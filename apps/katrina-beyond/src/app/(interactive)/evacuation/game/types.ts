/**
 * Shared contract for the Prepare & Evacuate game. Every module under game/ builds against this file.
 *
 * COORDINATES: the game lives on a fixed 1920x1080 "stage" (the demo video frame). The PSD is 3840x2160,
 * so stage px = PSD px / 2. Everything is positioned in stage px and the whole stage is CSS-scaled to
 * fit the viewport. public/evacuation/layers.json stores each exported layer's PSD-px {x,y,w,h}.
 */

export const STAGE = { w: 1920, h: 1080 } as const;

/** Bottom info panel rectangle (stage px). */
export const PANEL = { x: 33, y: 725, w: 1855, h: 337 } as const;

/** Tools panel rectangle (stage px). */
export const TOOLS_BOX = { x: 1603, y: 144, w: 287, h: 396 } as const;

export type Rect = { x: number; y: number; w: number; h: number };
export type Pt = { x: number; y: number };

export type ToolId = "tap" | "drag" | "lasso";

/** Instruction copy shown under the three tool buttons for the active tool. */
export const TOOL_HINTS: Record<ToolId, string> = {
  tap: "Use “Tap” tool to select or deselect an object",
  drag: "Use “Drag & Drop” tool to select an object and move it",
  lasso: "Use “Lasso” tool to draw a region around an object",
};

/** Checklist row state: empty box / orange check (item on offer) / green check (done). */
export type RowState = "pending" | "active" | "done";

export type ChecklistRow = { id: string; label: string };

/** One line of centered panel copy. `bold` = heavy weight, `gap` = leave a blank line before it. */
export type PanelLine = { text: string; bold?: boolean; gap?: boolean };

/** An image inside a draggable cluster; x/y/w/h are relative to the cluster's top-left, in stage px. */
export type ClusterImage = { src: string; x: number; y: number; w: number; h: number };

/** A group of images the player drags (kit / backpack / car steps). */
export type Cluster = {
  /** Cluster box size in stage px (images are positioned inside it). */
  w: number;
  h: number;
  images: ClusterImage[];
};

/** A "drag this cluster into the container" step. */
export type PackStep = {
  kind: "pack";
  /** Checklist row completed by this step. */
  rowId: string;
  cluster: Cluster;
  /** Caption lines shown under the cluster (e.g. "A manual can opener is a must !"). */
  caption: string[];
};

/** Free-form panel message step (intro / outro / alert). Advances automatically after `holdMs` or on tap when `tapToContinue`. */
export type MessageStep = {
  kind: "message";
  /** Optional panel title override (otherwise the section title). */
  title?: string;
  lines: PanelLine[];
  /** Lines revealed one after another (outro bullets); fade each in every `stagger` ms. */
  stagger?: number;
  /** Show the green arrow + pulsing target ring on the section's container; `lines` render to the right of the arrow. */
  arrow?: boolean;
  holdMs: number;
};

/** Alert screens: phone graphic on the left, copy in the middle, icon on the right. */
export type AlertStep = {
  kind: "alert";
  lines: PanelLine[];
  rightImage: string; // public path
  holdMs: number;
};

/** In-scene action step (house prep). `hotspot` ids are defined by sceneLayout.ts. */
export type SceneStep = {
  kind: "scene";
  /** Checklist row completed when the action(s) finish. */
  rowId: string;
  tool: ToolId;
  action: "drag" | "tap" | "lasso" | "none";
  /** Image shown at the left of the panel (e.g. dog, rocking chair, window). */
  panelImage: string;
  lines: PanelLine[];
  /** For action "none" ("Take no action!"): auto-complete after this many ms. */
  autoCompleteMs?: number;
};

export type Step = PackStep | MessageStep | AlertStep | SceneStep;

export type SectionId = "kit" | "house" | "foot" | "car" | "pet" | "end";

export type Section = {
  id: SectionId;
  /** Panel title, underlined, e.g. "BUILD YOUR SURVIVAL KIT". */
  title: string;
  checklist: ChecklistRow[];
  /** Container the player drops packs into. */
  container?: "bin" | "backpack" | "car";
  steps: Step[];
};

/** Everything the UI needs to render one frame of the game. */
export type GameView = {
  sectionIndex: number;
  stepIndex: number;
  rows: Record<string, RowState>;
  /** Scene flags toggled by completed house-prep steps. */
  scene: SceneFlags;
  /** Which tool is highlighted in the Tools panel. */
  tool: ToolId;
};

export type SceneFlags = {
  petInside: boolean;
  chairInside: boolean;
  flowersInside: boolean;
  garbageStored: boolean;
  /** 0..4 windows with closed shutters (index = window 1..4 order; see sceneLayout). */
  shuttersClosed: boolean[];
  leavesCleared: boolean;
  drainCleared: boolean;
  /** Survival kit bin placed in the house at the end of the kit section. */
  binInPlace: boolean;
};

export const INITIAL_SCENE_FLAGS: SceneFlags = {
  petInside: false,
  chairInside: false,
  flowersInside: false,
  garbageStored: false,
  shuttersClosed: [false, false, false, false],
  leavesCleared: false,
  drainCleared: false,
  binInPlace: false,
};

/** Convert a PSD-px rect (from layers.json) to stage px. */
export const psdToStage = (r: Rect): Rect => ({ x: r.x / 2, y: r.y / 2, w: r.w / 2, h: r.h / 2 });

/** Public URL prefix for exported art. */
export const ART = "/evacuation";
