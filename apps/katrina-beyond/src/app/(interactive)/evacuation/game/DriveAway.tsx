"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { ART } from "./types";

const CANVAS = { w: 1881, h: 1500 };
const SCALE = 0.8;
const PANEL_W = 1855;
// Timeline (ms): glide in and stop centred, hold so the car, girl and dog read clearly, then drive off.
const ARRIVE_MS = 1800;
const HOLD_MS = 2200;
const LEAVE_MS = 2700;
const DURATION = ARRIVE_MS + HOLD_MS + LEAVE_MS;
const BOUNCE_MS = 150;
const TOP = -280;

type R = { x: number; y: number; w: number; h: number };

const L: Record<string, R> = {
  umbra: { x: 8, y: 851, w: 1873, h: 229 },
  penumbra: { x: 116, y: 945, w: 1571, h: 113 },
  car: { x: 55, y: 403, w: 1801, h: 623 },
  driver: { x: 673, y: 431, w: 350, h: 184 },
  popeye: { x: 824, y: 439, w: 563, h: 150 },
  wheelBack: { x: 1335, y: 801, w: 189, h: 189 },
  wheelFront: { x: 260, y: 799, w: 189, h: 189 },
};

function Layer({ name, r, style }: { name: string; r: R; style?: CSSProperties }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`${ART}/car/motion-${name}.png`}
      alt=""
      draggable={false}
      className="absolute select-none"
      style={{ left: r.x, top: r.y, width: r.w, height: r.h, ...style }}
    />
  );
}

const spin: CSSProperties = { animation: `drive-spin ${DURATION}ms forwards` };

const pct = (ms: number) => ((ms / DURATION) * 100).toFixed(3);

/** Road bounce only while the car is moving: alternating steps in the arrive and leave windows, flat while stopped. */
function bounceFrames() {
  const step = (a: number, b: number) => {
    const out: string[] = [];
    for (let t = a, up = true; t < b; t += BOUNCE_MS, up = !up) out.push(`${pct(t)}%{transform:translateY(${up ? 0 : -2}px)}`);
    return out;
  };
  return [
    ...step(0, ARRIVE_MS),
    `${pct(ARRIVE_MS)}%{transform:translateY(0)}`,
    `${pct(ARRIVE_MS + HOLD_MS)}%{transform:translateY(0)}`,
    ...step(ARRIVE_MS + HOLD_MS + BOUNCE_MS, DURATION),
    "100%{transform:translateY(0)}",
  ].join(" ");
}

export default function DriveAway({ onDone }: { onDone: () => void }) {
  const done = useRef(false);
  const cb = useRef(onDone);

  useEffect(() => {
    cb.current = onDone;
  });

  useEffect(() => {
    const id = setTimeout(() => {
      if (done.current) return;
      done.current = true;
      cb.current();
    }, DURATION + 100);
    return () => clearTimeout(id);
  }, []);

  const width = CANVAS.w * SCALE;
  // Translate that puts the car body (not the whole canvas) at the panel centre.
  const stopX = Math.round(PANEL_W / 2 - (L.car.x + L.car.w / 2) * SCALE);

  return (
    <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden rounded-[inherit]">
      <style>{`
        @keyframes drive-x{0%{transform:translateX(${PANEL_W}px);animation-timing-function:cubic-bezier(.2,.7,.3,1)}${pct(ARRIVE_MS)}%{transform:translateX(${stopX}px);animation-timing-function:linear}${pct(ARRIVE_MS + HOLD_MS)}%{transform:translateX(${stopX}px);animation-timing-function:cubic-bezier(.6,0,.9,.6)}100%{transform:translateX(${-width}px)}}
        @keyframes drive-bounce{${bounceFrames()}}
        @keyframes drive-spin{0%{transform:rotate(0)}${pct(ARRIVE_MS)}%{transform:rotate(540deg)}${pct(ARRIVE_MS + HOLD_MS)}%{transform:rotate(540deg)}100%{transform:rotate(1980deg)}}
      `}</style>
      <div
        className="absolute"
        style={{
          left: 0,
          top: TOP,
          width,
          height: CANVAS.h * SCALE,
          animation: `drive-x ${DURATION}ms forwards`,
        }}
      >
        <div
          className="absolute left-0 top-0"
          style={{ width: CANVAS.w, height: CANVAS.h, transform: `scale(${SCALE})`, transformOrigin: "0 0" }}
        >
          <Layer name="umbra" r={L.umbra} />
          <Layer name="penumbra" r={L.penumbra} />
          <div className="absolute inset-0" style={{ animation: `drive-bounce ${DURATION}ms linear forwards` }}>
            <Layer name="car" r={L.car} />
            <Layer name="driver" r={L.driver} />
            <Layer name="popeye" r={L.popeye} />
            <Layer name="wheel-back" r={L.wheelBack} style={spin} />
            <Layer name="wheel-front" r={L.wheelFront} style={spin} />
          </div>
        </div>
      </div>
    </div>
  );
}
