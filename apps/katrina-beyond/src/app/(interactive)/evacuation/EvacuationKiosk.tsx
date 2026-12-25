"use client";

import { useEffect, useState } from "react";
import BeginPanel from "./game/BeginScreen";
import BottomPanel from "./game/BottomPanel";
import Header from "./game/Header";
import Scene from "./game/Scene";
import SceneInteraction from "./game/SceneInteraction";
import Stage from "./game/Stage";
import ToolsPanel from "./game/ToolsPanel";
import { preloadAssets } from "./game/preload";
import { IDLE_COUNTDOWN_MS, IDLE_PROMPT_MS } from "./game/gameData";
import { useGame } from "./game/useGame";
import AreYouStillThere from "../AreYouStillThere";
import { useIdlePrompt } from "../useIdlePrompt";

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

  useEffect(() => {
    let cancelled = false;
    preloadAssets((done, total) => !cancelled && setProgress(done / total)).then(
      () => !cancelled && setReady(true),
    );
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <Stage>
      {ready ? (
        <Game started={started} onBegin={() => setStarted(true)} onExit={() => setStarted(false)} />
      ) : (
        <Loading progress={progress} />
      )}
    </Stage>
  );
}

function Loading({ progress }: { progress: number }) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-6 text-white">
      <p className="font-light" style={{ fontSize: 44 }}>Prepare &amp; Evacuate</p>
      <div className="h-2 w-96 overflow-hidden rounded-full bg-white/20">
        <div className="h-full bg-sky-300 transition-[width]" style={{ width: `${Math.round(progress * 100)}%` }} />
      </div>
      <p className="text-xl text-white/70">Loading…</p>
    </div>
  );
}

function Game({ started, onBegin, onExit }: { started: boolean; onBegin: () => void; onExit: () => void }) {
  const game = useGame(onExit, started);
  const [dragging, setDragging] = useState<Dragging>(null);
  const { step, view } = game;
  const idle = useIdlePrompt({
    active: started && game.phase === "play",
    timeoutMs: IDLE_PROMPT_MS,
    countdownMs: IDLE_COUNTDOWN_MS,
    onReset: () => {
      game.reset();
      onExit();
    },
  });
  const rowId = step.kind === "scene" ? step.rowId : null;

  return (
    <div style={{ display: "contents" }} onPointerDownCapture={game.poke}>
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
        {started ? (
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
        ) : (
          <BeginPanel onBegin={onBegin} />
        )}
        {idle.prompting && (
          <AreYouStillThere secondsLeft={idle.secondsLeft} onStay={idle.stay} title="Still here?" />
        )}
    </div>
  );
}
