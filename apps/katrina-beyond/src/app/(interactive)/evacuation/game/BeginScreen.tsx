"use client";

import Header from "./Header";
import Scene from "./Scene";
import Stage from "./Stage";
import ToolsPanel from "./ToolsPanel";
import { INITIAL_SCENE_FLAGS, PANEL } from "./types";

/** Start screen: the game's first frame with a BEGIN button in the bottom panel. */
export default function BeginScreen({ onBegin }: { onBegin: () => void }) {
  return (
    <Stage>
      <Scene flags={INITIAL_SCENE_FLAGS} dragging={null} arrow={null} />
      <Header />
      <ToolsPanel tool="tap" />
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
            minWidth: 420,
            height: 120,
            padding: "0 80px",
            color: "#f3f6fa",
            fontSize: 52,
            fontWeight: 600,
            letterSpacing: "0.16em",
            background: "rgba(125,200,255,.06)",
            border: "3px solid rgba(160,210,255,.85)",
            touchAction: "manipulation",
          }}
        >
          BEGIN
        </button>
      </div>
    </Stage>
  );
}
