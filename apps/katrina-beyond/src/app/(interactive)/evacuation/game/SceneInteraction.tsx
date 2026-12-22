"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import LassoLayer from "./LassoLayer";
import { DRAG_OUTLINE } from "./outline";
import { lassoCoverage, padRect, rectCenter, rectContains } from "./geometry";
import { HOTSPOTS, LASSO_COVERAGE, LAYERS, WINDOWS, type LayerKey } from "./sceneLayout";
import { useDrag } from "./useDrag";
import { ART, type Pt, type Rect, type SceneFlags, type Step } from "./types";

type DragKey = "pet" | "chair" | "flowers" | "garbage";
type Kind = DragKey | "shutters" | "leaves" | "drain" | "tree";

/** Accepted aliases for Step.rowId (canonical ids are the Kind values). */
const ROW_ALIASES: Record<string, Kind> = {
  dog: "pet",
  furniture: "chair",
  flowerpots: "flowers",
  flowers: "flowers",
  garbagecan: "garbage",
  trash: "garbage",
  windows: "shutters",
  shutter: "shutters",
  gutters: "leaves",
  leaders: "leaves",
  sewer: "drain",
  drains: "drain",
  treespecialist: "tree",
};

const KINDS: readonly string[] = ["pet", "chair", "flowers", "garbage", "shutters", "leaves", "drain", "tree"];

const resolveKind = (rowId: string): Kind | null => {
  const id = rowId.toLowerCase().replace(/[^a-z]/g, "");
  if (KINDS.includes(id)) return id as Kind;
  return ROW_ALIASES[id] ?? null;
};

const DRAG_LAYERS: Record<DragKey, readonly LayerKey[]> = {
  pet: ["prep/boston-shadow-outside.png", "prep/boston-outside.png"],
  chair: ["prep/chair-shadow-outside.png", "prep/chair-outside.png"],
  flowers: ["prep/flowers-outside.png"],
  garbage: ["prep/garbage-shadow.png", "prep/garbage-can.png"],
};

const DONE_FLAG: Record<DragKey, keyof SceneFlags> = {
  pet: "petInside",
  chair: "chairInside",
  flowers: "flowersInside",
  garbage: "garbageStored",
};

const HANDLE_PAD = 16;
const DROP_PAD = 24;

const unionRect = (rects: Rect[]): Rect => {
  const x0 = Math.min(...rects.map((r) => r.x));
  const y0 = Math.min(...rects.map((r) => r.y));
  const x1 = Math.max(...rects.map((r) => r.x + r.w));
  const y1 = Math.max(...rects.map((r) => r.y + r.h));
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
};

const KEYFRAMES = `
@keyframes sceneint-shake{0%,100%{transform:translateX(0)}20%{transform:translateX(-6px) rotate(-.6deg)}40%{transform:translateX(6px) rotate(.6deg)}60%{transform:translateX(-4px)}80%{transform:translateX(3px)}}
@keyframes sceneint-flash{0%{opacity:.75}100%{opacity:0}}
@keyframes sceneint-miss{0%,100%{transform:translateX(0);opacity:1}15%{transform:translateX(-8px)}35%{transform:translateX(8px)}55%{transform:translateX(-6px)}75%{transform:translateX(4px)}90%{opacity:.9}}
`;

type Props = {
  step: Step;
  flags: SceneFlags;
  onDragging: (key: DragKey | null) => void;
  onComplete: () => void;
  onTapWindow: (index: number) => void;
  onPoke?: () => void;
};

export default function SceneInteraction({ step, flags, onDragging, onComplete, onTapWindow, onPoke }: Props) {
  if (step.kind !== "scene") return null;
  const kind = resolveKind(step.rowId);
  if (!kind) return null;

  return (
    <div className="absolute inset-0 z-30" style={{ pointerEvents: "none" }} onPointerDownCapture={() => onPoke?.()}>
      <style>{KEYFRAMES}</style>
      {(kind === "pet" || kind === "chair" || kind === "flowers" || kind === "garbage") && (
        <DragObject
          key={kind}
          dragKey={kind}
          done={flags[DONE_FLAG[kind]] as boolean}
          onDragging={onDragging}
          onComplete={onComplete}
        />
      )}
      {kind === "shutters" && <Shutters closed={flags.shuttersClosed} onTapWindow={onTapWindow} />}
      {(kind === "leaves" || kind === "drain") && <LassoStep key={kind} kind={kind} onComplete={onComplete} />}
      {kind === "tree" && <TreeShake />}
    </div>
  );
}

function DragObject({
  dragKey,
  done,
  onDragging,
  onComplete,
}: {
  dragKey: DragKey;
  done: boolean;
  onDragging: (key: DragKey | null) => void;
  onComplete: () => void;
}) {
  const hotspot: { source: Rect; target: Rect; accept?: Rect } = HOTSPOTS[dragKey];
  const { source, target } = hotspot;
  const accept = hotspot.accept ?? padRect(target, DROP_PAD);
  const rects = DRAG_LAYERS[dragKey].map((k) => LAYERS[k] as Rect);
  const box = padRect(unionRect(rects), HANDLE_PAD);
  const [land, setLand] = useState<Pt | null>(null);
  const [gone, setGone] = useState(false);
  const [press, setPress] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => void (timer.current && clearTimeout(timer.current)), []);

  const onDrop = useCallback(
    (pt: Pt, off: Pt) => {
      const c = rectCenter(source);
      const center = { x: c.x + off.x, y: c.y + off.y };
      const ok = rectContains(accept, pt) || rectContains(accept, center);
      if (!ok) {
        onDragging(null);
        return false;
      }
      if (dragKey === "garbage") setLand({ x: 0, y: 0 });
      else {
        const t = rectCenter(target);
        setLand({ x: t.x - center.x, y: t.y - center.y });
      }
      timer.current = setTimeout(() => {
        setGone(true);
        onDragging(null);
        onComplete();
      }, 250);
      return true;
    },
    [dragKey, source, target, accept, onDragging, onComplete],
  );

  const drag = useDrag({ disabled: done || gone || land !== null, onDrop, onStart: () => {
      setPress((n) => n + 1);
      onDragging(dragKey);
    },
  });

  if (done || gone) return null;

  const tx = drag.offset.x + (land?.x ?? 0);
  const ty = drag.offset.y + (land?.y ?? 0);
  const lifted = drag.dragging;

  return (
    <div
      {...drag.bind}
      style={{
        ...drag.bind.style,
        position: "absolute",
        left: box.x,
        top: box.y,
        width: box.w,
        height: box.h,
        pointerEvents: "auto",
        cursor: "grab",
        transform: `translate(${tx}px, ${ty}px)`,
        transition: drag.settling || land ? "transform 250ms ease-out, opacity 250ms ease-out" : "none",
        opacity: land && dragKey === "garbage" ? 0 : 1,
        filter: lifted ? "drop-shadow(0 10px 8px rgba(0,0,0,.45))" : undefined,
        zIndex: lifted ? 5 : 1,
      }}
    >
      <style>{`@keyframes press-pop{0%{transform:scale(1)}40%{transform:scale(.9)}100%{transform:scale(1)}}`}</style>
      <div key={press} style={{ position: "absolute", inset: 0, animation: press ? "press-pop 220ms ease-out" : undefined }}>
      {DRAG_LAYERS[dragKey].map((k) => {
        const r = LAYERS[k] as Rect;
        return (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={k}
            src={`${ART}/${k}`}
            alt=""
            draggable={false}
            style={{ position: "absolute", left: r.x - box.x, top: r.y - box.y, width: r.w, height: r.h, pointerEvents: "none", filter: /shadow|reflection/.test(k) ? undefined : DRAG_OUTLINE }}
          />
        );
      })}
      </div>
    </div>
  );
}

function Shutters({ closed, onTapWindow }: { closed: boolean[]; onTapWindow: (index: number) => void }) {
  const [flash, setFlash] = useState<Record<number, number>>({});
  return (
    <>
      {WINDOWS.map((w) => (
        <button
          key={w.id}
          type="button"
          aria-label={`Close shutters on window ${w.id + 1}`}
          onPointerDown={() => {
            if (closed[w.id]) return;
            setFlash((f) => ({ ...f, [w.id]: (f[w.id] ?? 0) + 1 }));
            onTapWindow(w.id);
          }}
          style={{
            position: "absolute",
            left: w.hit.x,
            top: w.hit.y,
            width: w.hit.w,
            height: w.hit.h,
            background: "transparent",
            border: 0,
            padding: 0,
            pointerEvents: closed[w.id] ? "none" : "auto",
            touchAction: "none",
          }}
        >
          {flash[w.id] ? (
            <span
              key={flash[w.id]}
              style={{
                position: "absolute",
                inset: 0,
                borderRadius: 8,
                background: "rgba(207,232,255,.55)",
                animation: "sceneint-flash 350ms ease-out forwards",
                pointerEvents: "none",
              }}
            />
          ) : null}
        </button>
      ))}
    </>
  );
}

function LassoStep({ kind, onComplete }: { kind: "leaves" | "drain"; onComplete: () => void }) {
  const zone = HOTSPOTS[kind].zone;
  const [miss, setMiss] = useState(0);
  const [done, setDone] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [showMiss, setShowMiss] = useState(false);
  useEffect(() => () => void (timer.current && clearTimeout(timer.current)), []);

  const handle = useCallback(
    (poly: Pt[]) => {
      if (lassoCoverage(poly, zone) >= LASSO_COVERAGE) {
        setDone(true);
        onComplete();
        return;
      }
      setMiss((m) => m + 1);
      setShowMiss(true);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setShowMiss(false), 700);
    },
    [zone, onComplete],
  );

  const o = padRect(zone, 10);
  return (
    <>
      {showMiss && (
        <div
          key={miss}
          style={{
            position: "absolute",
            left: o.x,
            top: o.y,
            width: o.w,
            height: o.h,
            border: "3px dashed #ffb35c",
            borderRadius: 14,
            animation: "sceneint-miss 600ms ease-in-out",
            pointerEvents: "none",
          }}
        />
      )}
      <LassoLayer active={!done} onComplete={handle} />
    </>
  );
}

function TreeShake() {
  const s = HOTSPOTS.tree.source;
  const [n, setN] = useState(0);
  return (
    <div
      key={n}
      onPointerDown={() => setN((v) => v + 1)}
      style={{
        position: "absolute",
        left: s.x,
        top: s.y,
        width: s.w,
        height: s.h,
        pointerEvents: "auto",
        touchAction: "none",
        animation: n ? "sceneint-shake 350ms ease-in-out" : undefined,
      }}
    />
  );
}
