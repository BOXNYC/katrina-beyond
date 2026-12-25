"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { StageContext, type StageApi } from "./stageContext";
import { STAGE } from "./types";

/** Video typeface is a light/regular humanist sans (Myriad-like); Gill Sans is the closest face on kiosk Macs. */
export const STAGE_FONT = '"Gill Sans", "Gill Sans MT", Calibri, "Trebuchet MS", "Segoe UI", sans-serif';

export default function Stage({ children }: { children?: React.ReactNode }) {
  const outerRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const el = outerRef.current;
    if (!el) return;
    const update = () => {
      const { clientWidth: w, clientHeight: h } = el;
      if (w > 0 && h > 0) setScale(Math.min(w / STAGE.w, h / STAGE.h));
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const toStage = useCallback((clientX: number, clientY: number) => {
    const r = boxRef.current?.getBoundingClientRect();
    if (!r || r.width === 0) return { x: clientX, y: clientY };
    const s = r.width / STAGE.w;
    return { x: (clientX - r.left) / s, y: (clientY - r.top) / s };
  }, []);

  const api = useMemo<StageApi>(() => ({ scale, toStage }), [scale, toStage]);

  return (
    <div
      ref={outerRef}
      className="fixed inset-0 flex items-center justify-center overflow-hidden select-none"
      style={{ background: "#0b1622", touchAction: "none" }}
    >
      <StageContext.Provider value={api}>
        <div
          ref={boxRef}
          style={{
            position: "relative",
            flex: "none",
            width: STAGE.w,
            height: STAGE.h,
            overflow: "hidden",
            background: "#0f1c2b",
            fontFamily: STAGE_FONT,
            fontWeight: 400,
            transform: `scale(${scale})`,
            transformOrigin: "center center",
            touchAction: "none",
          }}
        >
          {children}
        </div>
      </StageContext.Provider>
    </div>
  );
}
