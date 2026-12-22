"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { ART } from "./types";

const CANVAS = { w: 1881, h: 1500 };
const SCALE = 0.8;
const PANEL_W = 1855;
const DURATION = 4200;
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

const spin: CSSProperties = { animation: "drive-spin 0.5s linear infinite" };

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

  return (
    <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden rounded-[inherit]">
      <style>{`
        @keyframes drive-x{0%{transform:translateX(${PANEL_W}px);animation-timing-function:cubic-bezier(.3,.6,.5,1)}25%{transform:translateX(${Math.round(PANEL_W * 0.6)}px);animation-timing-function:linear}100%{transform:translateX(${-width}px)}}
        @keyframes drive-bounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-2px)}}
        @keyframes drive-spin{to{transform:rotate(360deg)}}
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
          <div className="absolute inset-0" style={{ animation: "drive-bounce 0.3s ease-in-out infinite" }}>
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
