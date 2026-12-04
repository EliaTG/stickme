import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import FaceImage, { type AppliedFace } from "./FaceImage";
import type { Movement } from "./StickMe";

type CharacterProps = {
    movement: Movement;
    isPaused: boolean;
    face: AppliedFace | null;
};

const waveBeats = [
    { duration: 0.42, body: 2, dip: 6, leftArm: -4, leftElbow: 6, rightArm: -24, rightElbow: -13, wrist: 11 },
    { duration: 0.25, body: -2, dip: 3, leftArm: 4, leftElbow: -5, rightArm: -19, rightElbow: 15, wrist: 28 },
    { duration: 0.28, body: 1, dip: 8, leftArm: -3, leftElbow: 4, rightArm: -23, rightElbow: -17, wrist: -18 },
    { duration: 0.23, body: -1, dip: 4, leftArm: 2, leftElbow: -3, rightArm: -18, rightElbow: 11, wrist: 23 },
    { duration: 0.43, body: 0, dip: 0, leftArm: 0, leftElbow: 0, rightArm: 0, rightElbow: 0, wrist: 0 },
];

type Point = readonly [number, number];

const legs = [
    { side: "left", hip: [138, 227], knee: [115, 300], ankle: [104, 354], foot: "M104 354 L85 367 L97 368 Z" },
    { side: "right", hip: [162, 227], knee: [185, 300], ankle: [198, 354], foot: "M198 354 L217 367 L205 368 Z" },
] as const;

function bodyPose(lean: number, dip: number) {
    const radians = lean * Math.PI / 180;
    const c = Math.cos(radians);
    const s = Math.sin(radians);
    const tx = 150 * (1 - c) + 360 * s;
    const ty = 360 * (1 - c) - 150 * s + dip;
    return {
        transform: `matrix(${c} ${s} ${-s} ${c} ${tx} ${ty})`,
        move: ([x, y]: Point): Point => [c * x - s * y + tx, s * x + c * y + ty],
    };
}

function bentKnee(leg: (typeof legs)[number], [x, y]: Point): Point {
    const dx = leg.ankle[0] - x;
    const dy = leg.ankle[1] - y;
    const reach = Math.hypot(dx, dy);
    const thigh = Math.hypot(leg.knee[0] - leg.hip[0], leg.knee[1] - leg.hip[1]);
    const shin = Math.hypot(leg.ankle[0] - leg.knee[0], leg.ankle[1] - leg.knee[1]);

    // Find the outward intersection of the thigh and shin circles with the ankle planted.
    const along = (reach ** 2 + thigh ** 2 - shin ** 2) / (2 * reach);
    const across = Math.sqrt(Math.max(0, thigh ** 2 - along ** 2)) * (leg.side === "left" ? 1 : -1);
    return [x + (along * dx - across * dy) / reach, y + (along * dy + across * dx) / reach];
}

function legPoints(hip: Point, knee: Point, ankle: Point) {
    return [hip, knee, ankle].map((point) => point.join(",")).join(" ");
}

const fingers = [
    { name: "thumb", points: [[-6, -9], [-10, -13], [-13, -17]] },
    { name: "index", points: [[-4, -14], [-6, -21], [-7, -28]] },
    { name: "middle", points: [[0, -15], [0, -23], [0, -31]] },
    { name: "ring", points: [[4, -14], [5, -21], [6, -28]] },
    { name: "pinky", points: [[8, -11], [10, -17], [11, -23]] },
] as const;

function Joint({ x, y, part = "body-joint" }: { x: number; y: number; part?: string }) {
    return <circle data-part={part} cx={x} cy={y} r={2.7} fill="#f4f4f4" strokeWidth={1.35} />;
}

function Hand({ transform }: { transform: string }) {
    return (
        <g data-part="hand" transform={transform} strokeWidth={1.1}>
            <path d="M0 0 L-6 -9 L-4 -14 L0 -15 L4 -14 L8 -11 Z M0 0 L-4 -14 M0 0 L4 -14" />
            {fingers.map(({ name, points }) => (
                <g key={name} data-part="finger">
                    <polyline points={points.map(([x, y]) => `${x},${y}`).join(" ")} />
                    {points.map(([x, y]) => (
                        <circle key={`${x},${y}`} cx={x} cy={y} r={1.35} fill="#f4f4f4" />
                    ))}
                </g>
            ))}
        </g>
    );
}

export default function Character({ movement, isPaused, face }: CharacterProps){
    const characterRef = useRef<SVGSVGElement>(null);
    const animationRef = useRef<gsap.core.Timeline | null>(null);
    const [faceUrl, setFaceUrl] = useState("");
    const faceFile = face?.file;

    useEffect(() => {
        if (!faceFile) {
            setFaceUrl("");
            return;
        }

        const url = URL.createObjectURL(faceFile);
        setFaceUrl(url);
        return () => URL.revokeObjectURL(url);
    }, [faceFile]);

    useEffect(() => {
        if (movement !== "Wave") return;

        const context = gsap.context(() => {
            const body = "[data-part='body']";
            gsap.set("#left-arm", { svgOrigin: "127 124" });
            gsap.set("#right-arm", { svgOrigin: "173 124" });
            gsap.set("#left-forearm", { svgOrigin: "105 175" });
            gsap.set("#right-forearm", { svgOrigin: "195 155" });
            gsap.set("#right-wrist", { svgOrigin: "215 110" });

            const wave = gsap.timeline({
                repeat: -1,
                paused: true,
                defaults: { ease: "sine.inOut" },
            });

            let start = 0;
            for (const beat of waveBeats) {
                const { duration } = beat;
                const pose = bodyPose(beat.body, beat.dip);
                wave.to(body, { attr: { transform: pose.transform }, duration }, start);

                for (const leg of legs) {
                    const hip = pose.move(leg.hip);
                    const knee = bentKnee(leg, hip);
                    const group = `[data-leg='${leg.side}']`;
                    wave
                        .to(`${group} polyline`, { attr: { points: legPoints(hip, knee, leg.ankle) }, duration }, start)
                        .to(`${group} [data-part='knee']`, { attr: { cx: knee[0], cy: knee[1] }, duration }, start);
                }

                // The elbow and wrist follow the shoulder, then settle into the same pose.
                const elbowLag = duration * 0.18;
                const wristLag = duration * 0.34;
                wave
                    .to("#left-arm", { rotation: beat.leftArm, duration }, start)
                    .to("#right-arm", { rotation: beat.rightArm, duration }, start)
                    .to("#left-forearm", {
                        rotation: beat.leftElbow, duration: duration - elbowLag,
                    }, start + elbowLag)
                    .to("#right-forearm", {
                        rotation: beat.rightElbow, duration: duration - elbowLag,
                    }, start + elbowLag)
                    .to("#right-wrist", {
                        rotation: beat.wrist, duration: duration - wristLag,
                    }, start + wristLag);
                start += duration;
            }

            animationRef.current = wave;
        }, characterRef);

        return () => {
            context.revert();
            animationRef.current = null;
        };
    }, [movement]);

    useEffect(() => {
        animationRef.current?.paused(isPaused);
    }, [movement, isPaused]);
    return (
        <svg
            ref={characterRef}
            viewBox="0 0 300 400"
            className="h-[55svh] w-full max-w-75"
            role="img"
            aria-label="Stick Me character"
            fill="none"
            stroke="#414141"
            strokeWidth={1.65}
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            {legs.map(({ side, hip, knee, ankle, foot }) => (
                <g key={side} data-leg={side}>
                    <polyline points={legPoints(hip, knee, ankle)} />
                    <path d={foot} />
                    <Joint x={knee[0]} y={knee[1]} part="knee" />
                    <Joint x={ankle[0]} y={ankle[1]} />
                </g>
            ))}
            <g data-part="body" transform={bodyPose(0, 0).transform}>
                {face && faceUrl ? (
                    <g transform="translate(150 65)">
                        <FaceImage imageUrl={faceUrl} adjustment={face} />
                    </g>
                ) : (
                    <circle cx={150} cy={65} r={35} />
                )}

                <path d="M150 100 V115 M127 124 L150 115 L173 124 L162 227 H138 Z M150 115 V227" />

                <g id="left-arm">
                    <path d="M127 124 L105 175" />
                    <g id="left-forearm">
                        <path d="M105 175 L75 210" />
                        <Hand transform="translate(75 210) rotate(-139) scale(-1 1)" />
                        <Joint x={75} y={210} />
                    </g>
                    <Joint x={105} y={175} />
                </g>

                <g id="right-arm">
                    <path d="M173 124 L195 155" />
                    <g id="right-forearm">
                        <path d="M195 155 L215 110" />
                        <g id="right-wrist">
                            <Hand transform="translate(215 110) rotate(24)" />
                            <Joint x={215} y={110} />
                        </g>
                    </g>
                    <Joint x={195} y={155} />
                </g>

                <Joint x={150} y={115} />
                <Joint x={127} y={124} />
                <Joint x={173} y={124} />
                <Joint x={138} y={227} />
                <Joint x={162} y={227} />
            </g>
        </svg>
    );
}
