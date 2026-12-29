"use client";

import { PANEL } from "./types";

/** Start screen content: a BEGIN button in the bottom panel. Rendered inside the game's own Stage so the scene never remounts. */
export default function BeginPanel({ onBegin }: { onBegin: () => void }) {
  return (
    <div
      className="absolute flex items-center justify-center rounded-[14px]"
      style={{
        left: PANEL.x,
        top: PANEL.y,
        width: PANEL.w,
        height: PANEL.h,
        background: "rgba(24,38,56,.9)",
        border: "1.5px solid rgba(160,190,220,.35)",
        boxSizing: "border-box",
        zIndex: 30,
      }}
    >
      <button
        type="button"
        onClick={onBegin}
        autoFocus
        className="cursor-pointer select-none rounded-full transition-[transform,background-color,box-shadow] duration-150 hover:bg-sky-300/15 hover:shadow-[0_0_28px_rgba(125,200,255,.35)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-200/70 active:scale-95 active:bg-sky-300/30"
        style={{
          minWidth: 300,
          height: 84,
          padding: "0 56px",
          color: "#f3f6fa",
          fontSize: 36,
          fontWeight: 600,
          letterSpacing: "0.16em",
          background: "rgba(125,200,255,.06)",
          border: "2.5px solid rgba(160,210,255,.85)",
          touchAction: "manipulation",
        }}
      >
        BEGIN
      </button>
    </div>
  );
}
