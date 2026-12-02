import { useState } from "react";
import Character from "./Character";
import ControlBar from "./ControlBar";


export type Movement = "Idle" | "Wave" | "Dance";

export default function StickMe() {
  const [movement, setMovement] = useState<Movement>("Idle");
  const [isPaused, setIsPaused] = useState(false);

  return(
      <>
        <Character movement={movement} isPaused={isPaused} />

        <ControlBar
          movement={movement}
          isPaused={isPaused}
          onMovementChange={setMovement}
          onTogglePause={() => setIsPaused((previous) => !previous)}
        />
      </>
  );
}
