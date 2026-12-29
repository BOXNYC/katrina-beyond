import { ART, STAGE, type SceneFlags } from "./types";
import { LAYERS, type LayerKey } from "./sceneLayout";

type Item = "pet" | "chair" | "flowers" | "garbage";
type Arrow = Item | "shutters" | "leaves" | "drain" | "tree";

type Props = {
  flags: SceneFlags;
  dragging?: Item | null;
  arrow?: Arrow | null;
  children?: React.ReactNode;
};

const ARROWS: Record<Arrow, LayerKey> = {
  pet: "prep/boston-arrow.png",
  chair: "prep/chair-arrow.png",
  flowers: "prep/flowers-arrow.png",
  garbage: "prep/garbage-arrows.png",
  shutters: "prep/shutter-arrows.png",
  leaves: "prep/leaves-arrow.png",
  drain: "prep/drain-arrows.png",
  tree: "prep/tree-arrows.png",
};

// Per-arrow nudge vector (stage px) toward the arrow's tip, applied via CSS vars.
const MOTION: Record<Arrow, [number, number]> = {
  pet: [-9, 0],
  chair: [9, 0],
  flowers: [9, 0],
  garbage: [9, 0],
  shutters: [0, 9],
  leaves: [0, 9],
  drain: [0, 9],
  tree: [-7, -7],
};

function Layer({
  k,
  show = true,
  pulse,
  z,
  motion,
}: {
  k: LayerKey;
  show?: boolean;
  pulse?: boolean;
  z?: number;
  motion?: [number, number];
}) {
  const r = LAYERS[k];
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`${ART}/${k}`}
      alt=""
      draggable={false}
      style={{
        position: "absolute",
        left: r.x,
        top: r.y,
        width: r.w,
        height: r.h,
        maxWidth: "none",
        zIndex: z,
        pointerEvents: "none",
        opacity: show ? 1 : 0,
        transition: "opacity 300ms",
        animation: pulse ? "evac-pulse 1s ease-in-out infinite" : undefined,
        ...(motion
          ? ({ "--evac-dx": `${motion[0]}px`, "--evac-dy": `${motion[1]}px` } as React.CSSProperties)
          : null),
      }}
    />
  );
}

export default function Scene({ flags, dragging = null, arrow = null, children }: Props) {
  const outside = (item: Item, inside: boolean) => !inside && dragging !== item;
  const petOut = outside("pet", flags.petInside);
  const chairOut = outside("chair", flags.chairInside);
  const flowersOut = outside("flowers", flags.flowersInside);
  const garbageOn = !flags.garbageStored && dragging !== "garbage";

  return (
    <div className="absolute inset-0" style={{ pointerEvents: "none" }}>
      <style>{`@keyframes evac-pulse{0%,100%{opacity:1;transform:translate(0,0)}50%{opacity:.55;transform:translate(var(--evac-dx,0px),var(--evac-dy,0px))}}`}</style>
      <Layer k="scene/bg.png" />
      {/* Header rule lives in the scene so the oak tree draws over it. */}
      <div style={{ position: "absolute", left: 0, top: 75, width: STAGE.w, height: 1.5, background: "#7fa6c8" }} />
      <Layer k="scene/house.png" />
      {/* Gray placement silhouettes on the floor, visible until the item lands (real inside layers cover them). */}
      <Layer k="prep/flowers-target.png" show={!flags.flowersInside} />
      <Layer k="prep/chair-target.png" show={!flags.chairInside} />
      <Layer k="prep/boston-target.png" show={!flags.petInside} />
      <Layer k="prep/bin-target.png" show={!flags.binInPlace} />
      <Layer k="prep/garbage-shadow.png" show={garbageOn} />
      <Layer k="prep/garbage-can.png" show={garbageOn} />
      <Layer k="prep/flowers-outside.png" show={flowersOut} />
      <Layer k="prep/flowers-inside.png" show={flags.flowersInside} />
      <Layer k="prep/drain-dirty.png" show={!flags.drainCleared} />
      <Layer k="prep/oak-tree.png" />
      <Layer k="prep/shutter-open.png" />
      {flags.shuttersClosed.map((closed, i) => (
        <Layer key={i} k={`prep/shutter-closed-${i + 1}.png` as LayerKey} show={closed} />
      ))}
      <Layer k="prep/chair-shadow-outside.png" show={chairOut} />
      <Layer k="prep/chair-reflection-outside.png" show={chairOut} />
      <Layer k="prep/chair-outside.png" show={chairOut} />
      <Layer k="prep/chair-shadow-inside.png" show={flags.chairInside} />
      <Layer k="prep/chair-reflection-inside.png" show={flags.chairInside} />
      <Layer k="prep/chair-inside.png" show={flags.chairInside} />
      <Layer k="prep/boston-shadow-outside.png" show={petOut} />
      <Layer k="prep/boston-outside.png" show={petOut} />
      <Layer k="prep/boston-shadow-inside.png" show={flags.petInside} />
      <Layer k="prep/boston-inside.png" show={flags.petInside} />
      <Layer k="prep/leaves.png" show={!flags.leavesCleared} />
      <Layer k="prep/bin-shadow.png" show={flags.binInPlace} />
      <Layer k="prep/bin-in-place.png" show={flags.binInPlace} />
      {arrow && <Layer key={arrow} k={ARROWS[arrow]} pulse z={20} motion={MOTION[arrow]} />}
      <div className="absolute inset-0" style={{ zIndex: 10, pointerEvents: "auto" }}>
        {children}
      </div>
    </div>
  );
}
