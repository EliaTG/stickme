import { useId } from "react";

export type FaceAdjustment = {
  scale: number;
  rotation: number;
};

export type AppliedFace = FaceAdjustment & { file: File };

type FaceImageProps = {
  imageUrl: string;
  adjustment: FaceAdjustment;
};

export default function FaceImage({ imageUrl, adjustment }: FaceImageProps) {
  const clipId = useId();
  const { scale, rotation } = adjustment;

  return (
    <>
      <defs>
        <clipPath id={clipId}>
          <circle r={35} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        <image
          href={imageUrl}
          x={-35}
          y={-35}
          width={70}
          height={70}
          preserveAspectRatio="xMidYMid slice"
          transform={`rotate(${rotation}) scale(${scale / 100})`}
        />
      </g>
    </>
  );
}
