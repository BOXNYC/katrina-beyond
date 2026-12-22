"use client";

const W = 62;
const H = 40;

export default function PanelArrow({ x, y }: { x: number; y: number }) {
  return (
    <>
      <style>{`@keyframes arrow-nudge{0%,100%{transform:translateX(0)}50%{transform:translateX(-8px)}}`}</style>
      <svg
        viewBox="0 0 62 40"
        className="pointer-events-none absolute"
        style={{
          left: x - W / 2,
          top: y - H / 2,
          width: W,
          height: H,
          zIndex: 60,
          animation: "arrow-nudge 0.9s ease-in-out infinite",
        }}
      >
        <path
          d="M2 20 L22 2 L22 12 L60 12 L60 28 L22 28 L22 38 Z"
          fill="#3fae49"
          stroke="#1f6b2b"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </svg>
    </>
  );
}
