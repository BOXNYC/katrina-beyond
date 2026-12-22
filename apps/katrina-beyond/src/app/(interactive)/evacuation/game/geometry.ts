import type { Pt, Rect } from "./types";

export function pointInPolygon(pt: Pt, poly: readonly Pt[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i];
    const b = poly[j];
    if (a.y > pt.y !== b.y > pt.y && pt.x < ((b.x - a.x) * (pt.y - a.y)) / (b.y - a.y) + a.x) inside = !inside;
  }
  return inside;
}

/** Fraction (0..1) of a grid x grid sample of `zone` that lies inside the polygon (implicitly closed). */
export function lassoCoverage(poly: readonly Pt[], zone: Rect, grid = 12): number {
  if (poly.length < 3 || grid < 1) return 0;
  let hit = 0;
  for (let r = 0; r < grid; r++) {
    for (let c = 0; c < grid; c++) {
      const p = { x: zone.x + ((c + 0.5) / grid) * zone.w, y: zone.y + ((r + 0.5) / grid) * zone.h };
      if (pointInPolygon(p, poly)) hit++;
    }
  }
  return hit / (grid * grid);
}

export const rectContains = (rect: Rect, pt: Pt): boolean =>
  pt.x >= rect.x && pt.x <= rect.x + rect.w && pt.y >= rect.y && pt.y <= rect.y + rect.h;

export const padRect = (rect: Rect, px: number, py = px): Rect => ({
  x: rect.x - px,
  y: rect.y - py,
  w: rect.w + px * 2,
  h: rect.h + py * 2,
});

export const rectCenter = (rect: Rect): Pt => ({ x: rect.x + rect.w / 2, y: rect.y + rect.h / 2 });
