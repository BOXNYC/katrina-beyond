import { SECTIONS } from "./gameData";
import { LAYERS } from "./sceneLayout";
import { ART } from "./types";

const MOTION = ["umbra", "penumbra", "car", "driver", "popeye", "wheel-back", "wheel-front"];
const FIXED = [
  "ui/icon-tap.png",
  "ui/icon-drag.png",
  "ui/icon-lasso.png",
  "ui/alert-phone.png",
  "kit/bin-open.png",
  "kit/bin-closed.png",
  "kit/ring.png",
  "kit/panel-arrow.png",
  "backpack/olive-tan-tactical-backpack-product-photo.png",
  "car/car-open-trunk.png",
  ...MOTION.map((n) => `car/motion-${n}.png`),
].map((p) => `${ART}/${p}`);

/** Every image the game can show, as absolute URLs under /evacuation. */
export function assetUrls(): string[] {
  const urls = new Set<string>(FIXED);
  for (const k of Object.keys(LAYERS)) urls.add(`${ART}/${k}`);
  for (const section of SECTIONS) {
    for (const step of section.steps) {
      if (step.kind === "pack") step.cluster.images.forEach((i) => urls.add(i.src));
      else if (step.kind === "scene") urls.add(step.panelImage);
      else if (step.kind === "alert") urls.add(step.rightImage);
    }
  }
  return [...urls];
}

// Held at module level so the browser keeps the decoded images in cache.
const loaded: HTMLImageElement[] = [];

/** Loads and decodes all game art. Failures don't block; `onProgress` gets (done, total). */
export async function preloadAssets(onProgress?: (done: number, total: number) => void): Promise<void> {
  const urls = assetUrls();
  let done = 0;
  await Promise.all(
    urls.map(async (src) => {
      const img = new Image();
      img.src = src;
      try {
        await img.decode();
        loaded.push(img);
      } catch {
        // missing or undecodable art shouldn't stop the game from starting
      }
      onProgress?.(++done, urls.length);
    }),
  );
}
