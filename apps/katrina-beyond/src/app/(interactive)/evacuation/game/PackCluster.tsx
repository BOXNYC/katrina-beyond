"use client";

import { useEffect, useRef, useState } from "react";
import { PANEL } from "./types";
import type { Cluster, Pt } from "./types";
import { DRAG_OUTLINE } from "./outline";
import { useDrag } from "./useDrag";

const DROP_RADIUS = 70;
const FLY_MS = 400;

type Props = {
  cluster: Cluster;
  caption: string[];
  /** Cluster centre, panel-local px. */
  center: Pt;
  /** Drop ring centre, panel-local px. */
  target: Pt;
  boldCaption?: boolean;
  onComplete: () => void;
  onPoke?: () => void;
};

export default function PackCluster({ cluster, caption, center, target, boldCaption, onComplete, onPoke }: Props) {
  const [shown, setShown] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [press, setPress] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const id = requestAnimationFrame(() => setShown(true));
    return () => {
      cancelAnimationFrame(id);
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const { offset, dragging, settling, bind } = useDrag({
    disabled: accepted,
    onDrop: (pt) => {
      const dx = pt.x - (PANEL.x + target.x);
      const dy = pt.y - (PANEL.y + target.y);
      if (Math.hypot(dx, dy) > DROP_RADIUS) return false;
      setAccepted(true);
      timer.current = setTimeout(onComplete, FLY_MS);
      return true;
    },
  });

  const tx = accepted ? target.x - center.x : offset.x;
  const ty = accepted ? target.y - center.y : offset.y;
  const transition = accepted
    ? `transform ${FLY_MS}ms ease-in, opacity ${FLY_MS}ms ease-in`
    : settling
      ? "transform 250ms ease-out, opacity 400ms ease"
      : "opacity 400ms ease";

  return (
    <>
      <div
        {...bind}
        onPointerDown={(e) => {
          onPoke?.();
          if (!accepted) setPress((n) => n + 1);
          bind.onPointerDown(e);
        }}
        className="absolute"
        style={{
          ...bind.style,
          left: center.x - cluster.w / 2,
          top: center.y - cluster.h / 2,
          width: cluster.w,
          height: cluster.h,
          zIndex: dragging ? 40 : 20,
          cursor: dragging ? "grabbing" : "grab",
          opacity: shown && !accepted ? 1 : 0,
          transform: `translate(${tx}px, ${ty}px) scale(${accepted ? 0.2 : 1})`,
          transition,
          filter: dragging ? "drop-shadow(0 10px 14px rgba(0,0,0,.45))" : undefined,
        }}
      >
        <style>{`@keyframes press-pop{0%{transform:scale(1)}40%{transform:scale(.9)}100%{transform:scale(1)}}`}</style>
        <div key={press} className="absolute inset-0" style={{ animation: press ? "press-pop 220ms ease-out" : undefined }}>
        {cluster.images.map((img, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={`${img.src}-${i}`}
            src={img.src}
            alt=""
            draggable={false}
            className="pointer-events-none absolute select-none"
            style={{ left: img.x, top: img.y, width: img.w, height: img.h, objectFit: "contain", filter: DRAG_OUTLINE }}
          />
        ))}
        </div>
      </div>
      <div
        className="pointer-events-none absolute text-center whitespace-nowrap"
        style={{
          left: center.x - 400,
          width: 800,
          top: boldCaption ? 250 : 249,
          color: "#f3f6fa",
          fontSize: boldCaption ? 29 : 25,
          lineHeight: boldCaption ? "34px" : "30px",
          fontWeight: boldCaption ? 600 : 400,
          opacity: shown && !accepted ? 1 : 0,
          transition: "opacity 400ms ease",
        }}
      >
        {caption.map((line) => (
          <div key={line}>{line}</div>
        ))}
      </div>
    </>
  );
}
