"use client";

import { useCallback, useRef, useState } from "react";
import { useStage } from "./stageContext";
import type { Pt } from "./types";

type Options = {
  disabled?: boolean;
  /** Called on release with the pointer position in stage px. Return true to accept the drop, false to snap back. */
  onDrop: (pt: Pt, offset: Pt) => boolean;
  onStart?: () => void;
};

/**
 * Pointer-driven drag in stage space. Spread `bind` on the draggable element; apply `offset` as
 * `translate(offset.x px, offset.y px)` (stage px; the element lives inside the scaled stage).
 * `dragging` is true while held; a rejected drop animates back via `settling` (apply a CSS transition).
 */
export function useDrag({ disabled, onDrop, onStart }: Options) {
  const { toStage } = useStage();
  const start = useRef<Pt | null>(null);
  const [offset, setOffset] = useState<Pt>({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [settling, setSettling] = useState(false);

  const onPointerDown = useCallback(
    (e: React.PointerEvent) => {
      if (disabled) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      start.current = toStage(e.clientX, e.clientY);
      setSettling(false);
      setDragging(true);
      onStart?.();
    },
    [disabled, toStage, onStart],
  );

  const onPointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!start.current) return;
      const p = toStage(e.clientX, e.clientY);
      setOffset({ x: p.x - start.current.x, y: p.y - start.current.y });
    },
    [toStage],
  );

  const end = useCallback(
    (e: React.PointerEvent) => {
      if (!start.current) return;
      const p = toStage(e.clientX, e.clientY);
      const off = { x: p.x - start.current.x, y: p.y - start.current.y };
      start.current = null;
      setDragging(false);
      if (!onDrop(p, off)) {
        setSettling(true);
        setOffset({ x: 0, y: 0 });
      }
    },
    [toStage, onDrop],
  );

  const reset = useCallback(() => {
    setOffset({ x: 0, y: 0 });
    setSettling(false);
    setDragging(false);
  }, []);

  return {
    offset,
    dragging,
    settling,
    reset,
    bind: { onPointerDown, onPointerMove, onPointerUp: end, onPointerCancel: end, style: { touchAction: "none" as const } },
  };
}
