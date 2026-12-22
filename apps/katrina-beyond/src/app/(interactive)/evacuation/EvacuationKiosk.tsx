"use client";

import { useState } from "react";
import BottomPanel from "./game/BottomPanel";
import Header from "./game/Header";
import Scene from "./game/Scene";
import SceneInteraction from "./game/SceneInteraction";
import Stage from "./game/Stage";
import ToolsPanel from "./game/ToolsPanel";
import { useGame } from "./game/useGame";

type Dragging = "pet" | "chair" | "flowers" | "garbage" | null;
type Arrow = NonNullable<React.ComponentProps<typeof Scene>["arrow"]>;

const ARROWS: Record<string, Arrow> = {
  pet: "pet",
  chair: "chair",
  flowers: "flowers",
  garbage: "garbage",
  shutters: "shutters",
  leaves: "leaves",
  drain: "drain",
  tree: "tree",
};

export default function EvacuationKiosk() {
  const game = useGame();
  const [dragging, setDragging] = useState<Dragging>(null);
  const { step, view } = game;
  const rowId = step.kind === "scene" ? step.rowId : null;

  return (
    <div onPointerDownCapture={game.poke}>
      <Stage>
        <Scene
          flags={view.scene}
          dragging={dragging}
          arrow={rowId ? (ARROWS[rowId] ?? null) : null}
        >
          <SceneInteraction
            key={`${game.sectionIndex}-${game.stepIndex}`}
            step={step}
            flags={view.scene}
            onDragging={setDragging}
            onComplete={game.completeScene}
            onTapWindow={game.tapWindow}
            onPoke={game.poke}
          />
        </Scene>
        <Header />
        <ToolsPanel tool={view.tool} />
        <BottomPanel
          section={game.section}
          step={step}
          view={view}
          phase={game.phase}
          revealed={game.revealed}
          onPackComplete={game.completePack}
          onDriveDone={game.driveDone}
          onPoke={game.poke}
        />
      </Stage>
    </div>
  );
}
