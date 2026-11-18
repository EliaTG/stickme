import { useState } from "react";
import { Pause, Play } from "lucide-react";
import FaceUpload from "./FaceUpload";

export default function ControlBar(){
    const [movement, setMovement] = useState("Idle");
    const [isPaused, setIsPaused] = useState(false);
    return(
            <div className="fixed inset-x-4 bottom-6 mx-auto flex h-16 max-w-[760px] items-center justify-between rounded-full bg-[#24211F]/90 backdrop-blur-md px-4 text-[#F7F5F0] shadow-lg">
            <h3 className="ml-4">Stick Me</h3>

            <div className="flex items-center gap-1">
            {["Idle", "Wave", "Dance"].map((option) => (
                <button
                key={option}
                type="button"
                aria-pressed={movement === option}
                onClick={() => setMovement(option)}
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
            <div className="flex items-center">
                <FaceUpload/>
                <button
                    type="button"
                    onClick={() => setIsPaused((previous) => !previous)}
                    aria-label={isPaused ? "Play animation" : "Pause animation"}
                    className="flex ml-2 size-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/30 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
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