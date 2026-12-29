"use client";

import AlertPanel from "./AlertPanel";
import Checklist from "./Checklist";
import DriveAway from "./DriveAway";
import PackCluster from "./PackCluster";
import PanelArrow from "./PanelArrow";
import PanelCopy from "./PanelCopy";
import TargetRing from "./TargetRing";
import { ART, PANEL } from "./types";
import type { GameView, Pt, Section, Step } from "./types";

type Props = {
  section: Section;
  step: Step;
  view: GameView;
  phase: "play" | "driving" | "farewell";
  revealed: number;
  onPackComplete: () => void;
  onDriveDone: () => void;
  onPoke?: () => void;
};

const MID_X = 942;
const COPY_Y = 152;
/** Centre of the body copy; nudged left of the cluster centre so it reads balanced between the ring and checklist. */
const TEXT_X = MID_X - 40;
const CLUSTER_CENTER: Pt = { x: TEXT_X, y: 148 };


type Graphic = { src: string; left: number; top: number; width: number };

const RINGS = {
  bin: { x: 417.5, y: 149.5 },
  backpack: { x: 410.5, y: 153.5 },
  car: { x: 411.5, y: 153.5 },
  pet: { x: 223.5, y: 153.5 },
} as const;

// Arrow centre at rest (rightmost point of its nudge), measured from the video.
const ARROW_X = { bin: 575, backpack: 575, car: 575, pet: 575 } as const;
const ARROW_Y = { bin: 145.5, backpack: 153.5, car: 153.5, pet: 153.5 } as const;

/** Vertical arrow above the back-seat ring (arrow centre, panel-local). */
const PET_ARROW_Y = 50;

export default function BottomPanel({
  section,
  step,
  view,
  phase,
  revealed,
  onPackComplete,
  onDriveDone,
  onPoke,
}: Props) {
  const isPet = section.id === "pet";
  const container = isPet || section.id === "end" ? "car" : section.container;
  const isAlert = step.kind === "alert";
  const playing = phase === "play";
  const outro = step.kind === "message" && !step.arrow && view.stepIndex > 0;

  const graphic: Graphic | null =
    !playing || isAlert
      ? null
      : container === "bin"
        ? {
            src: `${ART}/kit/${outro && section.id === "kit" ? "bin-closed" : "bin-open"}.png`,
            left: 134,
            top: 58,
            width: 408,
          }
        : container === "backpack"
          ? { src: `${ART}/backpack/olive-tan-tactical-backpack-product-photo.png`, left: 242, top: 27, width: 250 }
          : container === "car"
            ? { src: `${ART}/car/car-open-trunk.png`, left: -255, top: 31, width: 765 }
            : null;

  const title = step.kind === "message" && step.title !== undefined ? step.title : section.title;
  const showTitle = playing && !isAlert && title !== "";
  const hideRows = section.id === "house" && step.kind === "message";
  const checklistX = section.id === "foot" || section.id === "car" ? 1364 : 1309;

  const ringKey = isPet ? "pet" : container;
  const ring = ringKey ? RINGS[ringKey] : null;
  const hasCopy = step.kind === "message" || step.kind === "scene";
  const copyCenterY = showTitle ? 184 : 168;

  return (
    <div
      className="absolute rounded-[14px]"
      style={{
        left: PANEL.x,
        top: PANEL.y,
        width: PANEL.w,
        height: PANEL.h,
        background: "rgba(24,38,56,.9)",
        border: "1.5px solid rgba(160,190,220,.35)",
        boxSizing: "border-box",
      }}
      onPointerDown={onPoke}
    >
      {phase === "driving" && (
        <div className="absolute inset-0 overflow-hidden rounded-[13px]">
          <DriveAway onDone={onDriveDone} />
        </div>
      )}

      {phase === "farewell" && step.kind === "message" && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center" style={{ color: "#f3f6fa", fontSize: 25, fontWeight: 600 }}>
            {step.lines.map((line, i) => (
              <div key={i}>{line.text}</div>
            ))}
          </div>
        </div>
      )}

      {playing && isAlert && <AlertPanel lines={step.lines} rightImage={step.rightImage} />}

      {graphic && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[13px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={graphic.src}
            alt=""
            draggable={false}
            className="absolute max-w-none select-none"
            style={{ left: graphic.left, top: graphic.top, width: graphic.width }}
          />
        </div>
      )}

      {playing && step.kind === "scene" && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={step.rowId}
          src={step.panelImage}
          alt=""
          draggable={false}
          className="pointer-events-none absolute select-none object-contain"
          style={{ left: 186, top: 36, width: 300, height: 270 }}
        />
      )}

      {showTitle && (
        <div
          className="absolute text-center whitespace-nowrap uppercase underline"
          style={{
            left: TEXT_X - 450,
            width: 900,
            top: 12,
            fontSize: 27,
            fontWeight: 400,
            lineHeight: "34px",
            color: "#e9eef5",
            textUnderlineOffset: 3,
            textDecorationThickness: 1,
          }}
        >
          {title}
        </div>
      )}

      {playing && !isAlert && !hideRows && <Checklist rows={section.checklist} states={view.rows} x={checklistX} />}

      {playing && step.kind === "message" && step.arrow && ring && ringKey && (
        <>
          {ringKey === "pet" ? (
            <PanelArrow x={RINGS.pet.x} y={PET_ARROW_Y} down />
          ) : (
            <PanelArrow x={ARROW_X[ringKey]} y={ARROW_Y[ringKey]} />
          )}
          <div
            className="absolute text-center whitespace-nowrap"
            style={{ left: TEXT_X - 350, width: 700, top: COPY_Y - 20, fontSize: 25, fontWeight: 400, lineHeight: "40px", color: "#f3f6fa" }}
          >
            {step.lines.map((line, i) => (
              <div key={i}>{line.text}</div>
            ))}
          </div>
        </>
      )}

      {playing && hasCopy && !(step.kind === "message" && step.arrow) && (
        <div className="absolute flex items-center justify-center" style={{ left: TEXT_X - 450, width: 900, top: 0, height: copyCenterY * 2 }}>
          <PanelCopy
            key={`${view.sectionIndex}-${view.stepIndex}`}
            lines={step.lines}
            visible={step.kind === "message" && step.stagger !== undefined ? revealed : undefined}
          />
        </div>
      )}

      {playing && ring && (step.kind === "pack" || (step.kind === "message" && step.arrow)) && (
        <TargetRing x={ring.x} y={ring.y} />
      )}

      {playing && step.kind === "pack" && ring && (
        <PackCluster
          key={`${view.sectionIndex}-${view.stepIndex}`}
          cluster={step.cluster}
          caption={step.caption}
          center={CLUSTER_CENTER}
          target={ring}
          boldCaption={section.id !== "kit"}
          onComplete={onPackComplete}
        />
      )}
    </div>
  );
}
