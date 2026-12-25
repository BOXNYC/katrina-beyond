"use client";

/** Drop-target ring, exported from the PSD ("bin open set" > "target") with its light edge strokes. */
const IMG = { src: "/evacuation/kit/ring.png", px: 222 };
const VISIBLE = 88; // ring diameter on the 1920 stage at size === VISIBLE

export default function TargetRing({ x, y, size = VISIBLE }: { x: number; y: number; size?: number }) {
  const w = (IMG.px / 2) * (size / VISIBLE);
  return (
    <>
      <style>{`@keyframes ring-pulse{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(1.05);opacity:.8}}`}</style>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={IMG.src}
        alt=""
        draggable={false}
        className="pointer-events-none absolute"
        style={{
          left: x - w / 2,
          top: y - w / 2,
          width: w,
          height: w,
          zIndex: 60,
          animation: "ring-pulse 1.4s ease-in-out infinite",
        }}
      />
    </>
  );
}
