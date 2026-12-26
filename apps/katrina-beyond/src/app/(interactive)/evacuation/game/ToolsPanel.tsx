import { ART, TOOLS_BOX, TOOL_HINTS, type ToolId } from "./types";

const TOOLS: { id: ToolId; label: string[]; icon: string }[] = [
  { id: "tap", label: ["Tap", "Tool"], icon: "icon-tap.png" },
  { id: "drag", label: ["Drag &", "Drop"], icon: "icon-drag.png" },
  { id: "lasso", label: ["Lasso", "Tool"], icon: "icon-lasso.png" },
];

export default function ToolsPanel({ tool }: { tool: ToolId }) {
  return (
    <div
      className="pointer-events-none absolute"
      style={{
        left: TOOLS_BOX.x,
        top: TOOLS_BOX.y,
        width: TOOLS_BOX.w,
        height: TOOLS_BOX.h,
        boxSizing: "border-box",
        borderRadius: 18,
        border: "1.5px solid rgba(255,255,255,.25)",
        background: "rgba(20,36,56,.7)",
        color: "#fff",
      }}
    >
      <div style={{ position: "absolute", left: 18, top: 14, fontWeight: 600, fontSize: 19, lineHeight: "24px" }}>
        ⌄ Tools
      </div>
      <div style={{ position: "absolute", left: 18, top: 62, display: "flex", gap: 7 }}>
        {TOOLS.map((t) => {
          const active = t.id === tool;
          return (
            <div
              key={t.id}
              style={{
                width: 78,
                height: 118,
                boxSizing: "border-box",
                borderRadius: 14,
                border: `1.5px solid ${active ? "rgba(255,255,255,.55)" : "rgba(255,255,255,.2)"}`,
                background: active ? "rgba(255,255,255,.2)" : "rgba(255,255,255,.04)",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                paddingTop: 10,
                transition: "background 300ms, border-color 300ms",
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`${ART}/ui/${t.icon}`} alt="" draggable={false} style={{ width: 50, height: 50, objectFit: "contain" }} />
              <div style={{ marginTop: 10, width: "100%", textAlign: "center", whiteSpace: "nowrap", fontWeight: 600, fontSize: 20, lineHeight: "20px" }}>
                {t.label.map((line) => (
                  <div key={line}>{line}</div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
      <div
        style={{
          position: "absolute",
          left: 14,
          right: 14,
          top: 240,
          textAlign: "center",
          fontWeight: 600,
          fontSize: 22,
          lineHeight: "28px",
        }}
      >
        {TOOL_HINTS[tool]}
      </div>
    </div>
  );
}
