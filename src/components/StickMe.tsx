import { useState } from "react";
import Character from "./Character";
import ControlBar from "./ControlBar";
import type { AppliedFace } from "./FaceImage";


export type Movement = "Idle" | "Wave" | "Dance";

export default function StickMe() {
  const [movement, setMovement] = useState<Movement>("Idle");
  const [isPaused, setIsPaused] = useState(false);
  const [face, setFace] = useState<AppliedFace | null>(null);

  return(
      <>
        <Character movement={movement} isPaused={isPaused} face={face} />

        <ControlBar
          movement={movement}
          isPaused={isPaused}
          face={face}
          onMovementChange={setMovement}
          onTogglePause={() => setIsPaused((previous) => !previous)}
          onApplyFace={setFace}
          onResetCharacter={() => {
            setFace(null);
            setMovement("Idle");
            setIsPaused(false);
          }}
        />
      </>
  );
}
