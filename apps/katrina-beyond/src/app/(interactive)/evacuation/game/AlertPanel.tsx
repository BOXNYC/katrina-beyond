"use client";

import { useEffect, useState } from "react";
import { ART, type PanelLine } from "./types";

const isCar = (src: string) => src.includes("car-and-highway");

export default function AlertPanel({ lines, rightImage }: { lines: PanelLine[]; rightImage: string }) {
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => setShown(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const car = isCar(rightImage);

  return (
    <div
      className="absolute inset-0"
      style={{
        opacity: shown ? 1 : 0,
        transform: shown ? "translateY(0)" : "translateY(16px)",
        transition: "opacity 500ms ease-out, transform 500ms ease-out",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`${ART}/ui/alert-phone.png`}
        alt=""
        draggable={false}
        className="absolute select-none"
        style={{ left: 40, top: "50%", width: 165, transform: "translateY(-50%) rotate(-6deg)" }}
      />
      <div
        className="absolute flex flex-col items-center justify-center text-center text-white"
        style={{ left: 330, width: 1170, top: 0, bottom: 0, fontSize: 20, lineHeight: "24px" }}
      >
        {lines.map((l, i) => (
          <p
            key={i}
            className="m-0"
            style={{
              fontWeight: l.bold || i === 0 ? 700 : 600,
              marginTop: l.gap ? 24 : 0,
              whiteSpace: "nowrap",
            }}
          >
            {l.text}
          </p>
        ))}
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={rightImage}
        alt=""
        draggable={false}
        className="absolute select-none"
        style={
          car
            ? {
                right: 120,
                top: "50%",
                width: 130,
                height: 130,
                transform: "translateY(-50%)",
                background: "#fff",
                borderRadius: 16,
                objectFit: "cover",
              }
            : {
                right: 50,
                top: "50%",
                width: 150,
                transform: "translateY(-50%) rotate(8deg)",
                borderRadius: 16,
              }
        }
      />
    </div>
  );
}
