"use client";

/** Green scene arrow from the PSD, flipped to point left. x,y = arrow centre at rest (its rightmost position). */
const W = 132;
const H = 110.5;

export default function PanelArrow({ x, y }: { x: number; y: number }) {
  return (
    <>
      <style>{`@keyframes arrow-nudge{0%,100%{transform:translateX(0)}50%{transform:translateX(-40px)}}`}</style>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/evacuation/kit/panel-arrow.png"
        alt=""
        draggable={false}
        className="pointer-events-none absolute"
        style={{
          left: x - W / 2,
          top: y - H / 2,
          width: W,
          height: H,
          zIndex: 60,
          animation: "arrow-nudge 1.3s linear infinite",
        }}
      />
    </>
  );
}
