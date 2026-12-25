"use client";

import { useEffect, useState } from "react";
import BeginScreen from "./game/BeginScreen";
import BottomPanel from "./game/BottomPanel";
import Header from "./game/Header";
import Scene from "./game/Scene";
import SceneInteraction from "./game/SceneInteraction";
import Stage from "./game/Stage";
import ToolsPanel from "./game/ToolsPanel";
import { preloadAssets } from "./game/preload";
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
  const [progress, setProgress] = useState(0);
  const [ready, setReady] = useState(false);
  const [started, setStarted] = useState(false);
  const [round, setRound] = useState(0);

  useEffect(() => {
    let cancelled = false;
    preloadAssets((done, total) => !cancelled && setProgress(done / total)).then(
      () => !cancelled && setReady(true),
    );
    return () => {
      cancelled = true;
    };
  }, []);

  if (!ready) return <Loading progress={progress} />;
  if (!started) {
    return (
      <BeginScreen
        onBegin={() => {
          setRound((r) => r + 1);
          setStarted(true);
        }}
      />
    );
  }
  return <Game key={round} onExit={() => setStarted(false)} />;
}

function Loading({ progress }: { progress: number }) {
  return (
    <Stage>
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-6 text-white">
        <p className="font-light" style={{ fontSize: 44 }}>Prepare &amp; Evacuate</p>
        <div className="h-2 w-96 overflow-hidden rounded-full bg-white/20">
          <div className="h-full bg-sky-300 transition-[width]" style={{ width: `${Math.round(progress * 100)}%` }} />
        </div>
        <p className="text-xl text-white/70">Loading…</p>
      </div>
    </Stage>
  );
}

function Game({ onExit }: { onExit: () => void }) {
  const game = useGame(onExit);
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
