/**
* Scene layer rectangles in STAGE px (PSD px / 2), generated from public/evacuation/layers.json.
* Key = path under /evacuation. Draw each <img> at {x,y} with width w / height h.
*/
import type { Rect } from "./types";

export const LAYERS = {
  "scene/bg.png": { x: 0.0, y: 0.0, w: 1920.0, h: 1080.0 },
  "scene/house.png": { x: 13.5, y: 154.5, w: 1761.0, h: 560.5 },
  "prep/garbage-can.png": { x: 218.0, y: 527.5, w: 102.0, h: 133.5 },
  "prep/garbage-shadow.png": { x: 207.5, y: 644.5, w: 115.5, h: 24.5 },
  "prep/garbage-arrows.png": { x: 181.5, y: 559.5, w: 159.5, h: 69.5 },
  "prep/flowers-outside.png": { x: 328.0, y: 366.5, w: 130.0, h: 79.5 },
  "prep/flowers-inside.png": { x: 632.5, y: 508.0, w: 104.5, h: 49.5 },
  "prep/flowers-target.png": { x: 632.5, y: 508.0, w: 104.5, h: 49.5 },
  "prep/flowers-arrow.png": { x: 262.5, y: 375.0, w: 83.0, h: 69.5 },
  "prep/drain-dirty.png": { x: 1215.5, y: 593.0, w: 322.5, h: 120.0 },
  "prep/drain-arrows.png": { x: 1294.0, y: 583.0, w: 178.0, h: 83.0 },
  "prep/oak-tree.png": { x: -454.5, y: -190.5, w: 1332.5, h: 924.0 },
  "prep/tree-arrows.png": { x: 185.0, y: 195.5, w: 191.0, h: 206.5 },
  "prep/shutter-open.png": { x: 484.5, y: 392.0, w: 23.5, h: 95.5 },
  "prep/shutter-closed-1.png": { x: 507.5, y: 392.0, w: 42.0, h: 95.5 },
  "prep/shutter-closed-2.png": { x: 685.0, y: 402.5, w: 58.5, h: 92.0 },
  "prep/shutter-closed-3.png": { x: 953.5, y: 406.0, w: 59.0, h: 87.0 },
  "prep/shutter-closed-4.png": { x: 1087.5, y: 431.5, w: 36.0, h: 54.0 },
  "prep/shutter-arrows.png": { x: 497.5, y: 309.0, w: 645.0, h: 114.5 },
  "prep/chair-outside.png": { x: 429.0, y: 449.0, w: 87.5, h: 103.5 },
  "prep/chair-shadow-outside.png": { x: 429.0, y: 545.0, w: 90.5, h: 11.5 },
  "prep/chair-reflection-outside.png": { x: 430.0, y: 544.5, w: 86.5, h: 32.0 },
  "prep/chair-inside.png": { x: 744.0, y: 457.0, w: 87.5, h: 103.5 },
  "prep/chair-shadow-inside.png": { x: 744.0, y: 553.0, w: 90.5, h: 11.5 },
  "prep/chair-reflection-inside.png": { x: 745.0, y: 552.5, w: 86.5, h: 32.0 },
  "prep/chair-target.png": { x: 747.5, y: 457.5, w: 81.5, h: 103.0 },
  "prep/chair-arrow.png": { x: 361.0, y: 461.0, w: 83.0, h: 69.5 },
  "prep/boston-outside.png": { x: 416.0, y: 618.5, w: 91.5, h: 71.0 },
  "prep/boston-shadow-outside.png": { x: 422.5, y: 674.0, w: 91.5, h: 18.0 },
  "prep/boston-inside.png": { x: 836.0, y: 488.5, w: 91.5, h: 71.0 },
  "prep/boston-shadow-inside.png": { x: 842.5, y: 544.0, w: 91.5, h: 18.0 },
  "prep/boston-target.png": { x: 847.0, y: 489.0, w: 69.0, h: 69.5 },
  "prep/boston-arrow.png": { x: 535.5, y: 609.0, w: 83.0, h: 69.5 },
  "prep/leaves.png": { x: 1169.0, y: 226.5, w: 406.5, h: 66.0 },
  "prep/leaves-2.png": { x: 1220.0, y: 234.0, w: 348.5, h: 55.5 },
  "prep/leaves-arrow.png": { x: 1317.5, y: 160.5, w: 167.5, h: 92.5 },
  "prep/bin-in-place.png": { x: 933.5, y: 508.5, w: 102.0, h: 53.0 },
  "prep/bin-target.png": { x: 933.5, y: 508.5, w: 102.5, h: 53.0 },
  "prep/bin-shadow.png": { x: 942.0, y: 558.0, w: 84.5, h: 5.5 },
} as const satisfies Record<string, Rect>;

export type LayerKey = keyof typeof LAYERS;

/** Window shutter overlays, in the order the player closes them (left to right). Hit areas are padded. */
export const WINDOWS: readonly { id: number; layer: LayerKey; hit: Rect }[] = [1, 2, 3, 4].map((i) => {
  const layer = `prep/shutter-closed-${i}.png` as LayerKey;
  const r = LAYERS[layer];
  return { id: i - 1, layer, hit: { x: r.x - 12, y: r.y - 8, w: r.w + 24, h: r.h + 16 } };
});

/**
 * Hotspots. `source` = where the object starts (drag handle / tap area); `target` = drop zone (drag steps);
 * `zone` = region the lasso must enclose (>= LASSO_COVERAGE of its area).
 */
/** Dropping a pet, chair or flower pot anywhere inside the house counts; the item then settles on its own `target`. */
const HOUSE_INTERIOR: Rect = { x: 540, y: 320, w: 960, h: 270 };

export const HOTSPOTS = {
  pet: { source: LAYERS["prep/boston-outside.png"], target: LAYERS["prep/boston-target.png"], accept: HOUSE_INTERIOR },
  chair: { source: LAYERS["prep/chair-outside.png"], target: LAYERS["prep/chair-target.png"], accept: HOUSE_INTERIOR },
  flowers: { source: LAYERS["prep/flowers-outside.png"], target: LAYERS["prep/flowers-target.png"], accept: HOUSE_INTERIOR },
  /** Garbage can is stored "behind the house": dropping it anywhere in this zone to the right of the can completes it. */
  garbage: { source: LAYERS["prep/garbage-can.png"], target: { x: 330, y: 500, w: 300, h: 200 } },
  leaves: { zone: LAYERS["prep/leaves.png"] },
  drain: { zone: LAYERS["prep/drain-dirty.png"] },
  /** Tapping/dragging the oak tree on the "Take no action!" step must not do anything but nudge. */
  tree: { source: { x: 190, y: 205, w: 175, h: 185 } },
} as const satisfies Record<string, { source?: Rect; target?: Rect; zone?: Rect; accept?: Rect }>;

/** Fraction of a lasso zone that must be enclosed to count. */
export const LASSO_COVERAGE = 0.6;
