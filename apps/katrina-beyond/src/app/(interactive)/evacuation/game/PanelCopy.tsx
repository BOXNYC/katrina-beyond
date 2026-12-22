"use client";

import { useEffect, useState } from "react";
import type { PanelLine } from "./types";

/** Centered panel copy. Lines fade in on mount; only the first `visible` lines are shown (staggered outros). */
export default function PanelCopy({ lines, visible = lines.length }: { lines: PanelLine[]; visible?: number }) {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setShown(true));
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <div className="text-center whitespace-nowrap" style={{ color: "#f3f6fa" }}>
      {lines.map((line, i) => (
        <div
          key={i}
          style={{
            marginTop: line.gap ? 22 : 0,
            fontSize: line.bold ? 27 : 22,
            lineHeight: line.bold ? "54px" : "40px",
            fontWeight: line.bold ? 700 : 500,
            opacity: shown && i < visible ? 1 : 0,
            transition: "opacity 500ms ease",
          }}
        >
          {line.text}
        </div>
      ))}
    </div>
  );
}
