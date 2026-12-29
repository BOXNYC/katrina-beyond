"use client";

/** Green scene arrow from the PSD, flipped to point left. x,y = arrow centre at rest (its rightmost position). */
const W = 132;
const H = 110.5;

export default function PanelArrow({ x, y, down = false }: { x: number; y: number; down?: boolean }) {
  if (down) {
    // Pointing down at the target: the left-pointing art rotated -90deg, nudging toward the tip.
    return (
      <>
        <style>{`@keyframes arrow-nudge-down{0%,100%{transform:translateY(0)}50%{transform:translateY(18px)}}`}</style>
        <div
          className="pointer-events-none absolute"
          style={{ left: x - H / 2, top: y - W / 2, width: H, height: W, zIndex: 60, animation: "arrow-nudge-down 1.3s linear infinite" }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/evacuation/kit/panel-arrow.png"
            alt=""
            draggable={false}
            style={{ position: "absolute", left: (H - W) / 2, top: (W - H) / 2, width: W, height: H, maxWidth: "none", transform: "rotate(-90deg)" }}
          />
        </div>
      </>
    );
  }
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
