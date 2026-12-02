import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import type { Movement } from "./StickMe";

type CharacterProps = {
    movement: Movement;
    isPaused: boolean;
};

export default function Character({ movement, isPaused }: CharacterProps){
    const characterRef = useRef<SVGSVGElement>(null);
    const animationRef = useRef<gsap.core.Tween | null>(null);

    useEffect(() => {
    const context = gsap.context(() => {
        if (movement !== "Wave") return;
        animationRef.current = gsap.to("#right-forearm", {
        rotation: 25,
        svgOrigin: "195 155",
        duration: 0.4,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
        paused: true,
        });
    }, characterRef);

    return () => {
        context.revert();
        animationRef.current = null;
    };
    }, [movement]);

    useEffect(() => {
        animationRef.current?.paused(isPaused);
    }, [movement, isPaused]);
    return(
       <svg
        ref={characterRef}
        viewBox="0 0 300 400"
        className="h-[55svh] w-full max-w-75"
        role="img"
        aria-label="Stick Me character"
        >
        <g
            fill="none"
            stroke="#171717"
            strokeWidth={4}
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <circle cx={150} cy={65} r={35} />

            <path d="M150 100 L150 230" />

            <g id="left-arm">
            <path d="M150 130 L105 175 L75 210" />
            </g>

            <g id="right-arm">
            <path d="M150 130 L195 155" />

            <g id="right-forearm">
                <path d="M195 155 L215 110" />
            </g>
            </g>

            <path d="M150 230 L115 300 L95 360" />
            <path d="M150 230 L185 300 L205 360" />
        </g>
    </svg>
    );
}
