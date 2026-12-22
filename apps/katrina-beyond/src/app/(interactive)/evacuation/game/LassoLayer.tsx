"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { STAGE, type Pt } from "./types";
import { useStage } from "./stageContext";

const MIN_POINTS = 8;
const MIN_EXTENT = 40;

type Props = {
  active: boolean;
  onComplete: (poly: Pt[]) => void;
};

export default function LassoLayer({ active, onComplete }: Props) {
  const { toStage } = useStage();
  const pts = useRef<Pt[]>([]);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const [path, setPath] = useState<Pt[]>([]);
  const [drawing, setDrawing] = useState(false);
  const [closed, setClosed] = useState(false);
  const [fading, setFading] = useState(false);

  const clearTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };
  useEffect(() => clearTimers, []);

  const onPointerDown = useCallback(
    (e: React.PointerEvent) => {
      if (!active) return;
      clearTimers();
      e.currentTarget.setPointerCapture(e.pointerId);
      pts.current = [toStage(e.clientX, e.clientY)];
      setPath(pts.current);
      setDrawing(true);
      setClosed(false);
      setFading(false);
    },
    [active, toStage],
  );

  const onPointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!drawing) return;
      const p = toStage(e.clientX, e.clientY);
      const last = pts.current[pts.current.length - 1];
      if (Math.hypot(p.x - last.x, p.y - last.y) < 3) return;
      pts.current = [...pts.current, p];
      setPath(pts.current);
    },
    [drawing, toStage],
  );

  const end = useCallback(() => {
    if (!drawing) return;
    setDrawing(false);
    const poly = pts.current;
    const xs = poly.map((p) => p.x);
    const ys = poly.map((p) => p.y);
    const extent = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
    setClosed(true);
    timers.current.push(
      setTimeout(() => setFading(true), 40),
      setTimeout(() => {
        setPath([]);
        setClosed(false);
        setFading(false);
      }, 360),
    );
    if (poly.length >= MIN_POINTS && extent >= MIN_EXTENT) onComplete(poly);
  }, [drawing, onComplete]);

  const points = path.map((p) => `${p.x},${p.y}`).join(" ");
  const stroke = { stroke: "#cfe8ff", strokeWidth: 3, strokeDasharray: "10 8", strokeLinejoin: "round" as const };

  return (
    <div
      className="absolute inset-0 z-40"
      style={{ pointerEvents: active ? "auto" : "none", touchAction: "none" }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={end}
      onPointerCancel={end}
    >
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full"
        viewBox={`0 0 ${STAGE.w} ${STAGE.h}`}
        style={{ opacity: fading ? 0 : 1, transition: "opacity 300ms ease-out" }}
      >
        {path.length > 1 &&
          (closed ? (
            <polygon points={points} fill="rgba(170,215,255,0.12)" {...stroke} />
          ) : (
            <polyline points={points} fill="none" strokeLinecap="round" {...stroke} />
          ))}
      </svg>
    </div>
  );
}
