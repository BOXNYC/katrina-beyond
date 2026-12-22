"use client";

export default function TargetRing({ x, y, size = 90 }: { x: number; y: number; size?: number }) {
  // Viewbox leaves room for the stroke and the pulse so the ring is never clipped.
  const box = size * 1.5;
  const r = size / 2 - 4;
  return (
    <>
      <style>{`@keyframes ring-pulse{0%,100%{transform:scale(1);opacity:.95}50%{transform:scale(1.08);opacity:.65}}`}</style>
      <svg
        viewBox={`0 0 ${box} ${box}`}
        className="pointer-events-none absolute overflow-visible"
        style={{
          left: x - box / 2,
          top: y - box / 2,
          width: box,
          height: box,
          zIndex: 60,
          animation: "ring-pulse 1.4s ease-in-out infinite",
        }}
      >
        <circle cx={box / 2} cy={box / 2} r={r} fill="rgba(95,191,95,.08)" stroke="#2f7a38" strokeWidth="9" />
        <circle cx={box / 2} cy={box / 2} r={r} fill="none" stroke="#6fcf6f" strokeWidth="6" />
      </svg>
    </>
  );
}
