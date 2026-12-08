import { Check, ChevronDown, Pause, Play } from "lucide-react";
import { useEffect, useRef } from "react";
import FaceUpload from "./FaceUpload";
import type { AppliedFace } from "./FaceImage";
import type { Movement } from "./StickMe";

type ControlBarProps = {
  movement: Movement;
  isPaused: boolean;
  face: AppliedFace | null;
  onMovementChange: (movement: Movement) => void;
  onTogglePause: () => void;
  onApplyFace: (face: AppliedFace) => void;
  onResetCharacter: () => void;
};

const movements: Movement[] = ["Idle", "Wave"];

export default function ControlBar({
  movement,
  isPaused,
  face,
  onMovementChange,
  onTogglePause,
  onApplyFace,
  onResetCharacter,
}: ControlBarProps) {
  const movementPicker = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    function closePickerOnOutsidePress(event: PointerEvent) {
      const picker = movementPicker.current;
      if (picker?.open && event.target instanceof Node && !picker.contains(event.target)) {
        picker.open = false;
      }
    }

    document.addEventListener("pointerdown", closePickerOnOutsidePress);
    return () => document.removeEventListener("pointerdown", closePickerOnOutsidePress);
  }, []);

  return (
    <div
      role="group"
      aria-label="Character controls"
      className="fixed inset-x-4 bottom-[max(2rem,env(safe-area-inset-bottom))] mx-auto flex h-16 max-w-190 items-center justify-between gap-2 rounded-full bg-[#24211F] px-2.5 text-[#F7F5F0] sm:bottom-6 sm:bg-[#24211F]/90 sm:px-4 sm:shadow-lg sm:backdrop-blur-md"
    >
      <h3 className="ml-4 hidden sm:block">Stick Me</h3>

      <div className="hidden items-center gap-1 sm:flex">
        {movements.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={movement === option}
            onClick={() => onMovementChange(option)}
            className={`cursor-pointer rounded-full px-4 py-3 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
              movement === option
                ? "bg-[#F7F5F0] text-[#24211F]"
                : "hover:bg-white/10"
            }`}
          >
            {option}
          </button>
        ))}
      </div>

      <div className="contents sm:flex sm:items-center sm:gap-2">
        <FaceUpload face={face} onApplyFace={onApplyFace} onResetCharacter={onResetCharacter} />
        <details
          ref={movementPicker}
          className="relative w-32 min-w-0 shrink sm:hidden"
          onBlur={(event) => {
            if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) {
              event.currentTarget.open = false;
            }
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape" && event.currentTarget.open) {
              event.stopPropagation();
              event.currentTarget.open = false;
              event.currentTarget.querySelector("summary")?.focus();
            }
          }}
        >
          <summary
            aria-label={`Movement: ${movement}`}
            className="flex h-11 cursor-pointer list-none items-center justify-center gap-2 rounded-full text-sm focus-visible:outline-2 focus-visible:outline-white min-[375px]:gap-3 [&::-webkit-details-marker]:hidden"
          >
            {movement}
            <ChevronDown size={16} className="shrink-0" aria-hidden="true" />
          </summary>
          <div className="absolute bottom-full left-1/2 mb-3 w-[150px] -translate-x-1/2 rounded-2xl border border-[#D0D0CB] bg-white p-1.5 text-[#171717] shadow-lg">
            {movements.map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={movement === option}
                onClick={() => {
                  onMovementChange(option);
                  const picker = movementPicker.current;
                  if (picker) {
                    picker.open = false;
                    picker.querySelector("summary")?.focus();
                  }
                }}
                className={`flex h-11 w-full cursor-pointer items-center gap-2 rounded-xl px-3 text-left text-sm focus-visible:outline-2 focus-visible:outline-[#24211F] ${
                  movement === option ? "bg-[#EEEEEA]" : "hover:bg-[#EEEEEA]"
                }`}
              >
                <Check size={16} className={movement === option ? "" : "invisible"} aria-hidden="true" />
                {option}
              </button>
            ))}
          </div>
        </details>
        <button
          type="button"
          onClick={onTogglePause}
          aria-label={isPaused ? "Play animation" : "Pause animation"}
          className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/30 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          {isPaused ? (
            <Play size={16} aria-hidden="true" />
          ) : (
            <Pause size={16} aria-hidden="true" />
          )}
        </button>
      </div>
    </div>
  );
}
