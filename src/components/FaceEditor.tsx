import { useId } from "react";
import FaceImage, { type FaceAdjustment } from "./FaceImage";

type FaceEditorProps = {
    imageUrl: string;
    adjustment: FaceAdjustment;
    onAdjustmentChange: (adjustment: FaceAdjustment) => void;
};

export default function FaceEditor({ imageUrl, adjustment, onAdjustmentChange }: FaceEditorProps) {
    const { scale, rotation } = adjustment;
    const scaleId = useId();
    const rotationId = useId();
    return(
        <div className="space-y-4">
            <p className="text-sm text-neutral-600">
                Adjust your face before using it.
            </p>
            <div className="flex h-64 items-center justify-center overflow-hidden rounded-xl bg-neutral-100">
                <svg viewBox="-37 -37 74 74" className="size-56 max-w-full" role="img" aria-label="Face preview">
                    <FaceImage imageUrl={imageUrl} adjustment={adjustment} />
                </svg>
            </div>

            <div>
                <div className="mb-2 flex justify-between text-sm">
                    <label htmlFor={scaleId}>Scale</label>
                    <span>{scale}%</span>
                </div>
                <input
                    id={scaleId}
                    type="range"
                    min={50}
                    max={200}
                    value={scale}
                    onChange={(event) =>
                        onAdjustmentChange({ ...adjustment, scale: Number(event.currentTarget.value) })
                    }
                    className="w-full accent-neutral-900"
                />
            </div>
             <div>
                <div className="mb-2 flex justify-between text-sm">
                    <label htmlFor={rotationId}>Rotation</label>
                    <span>{rotation}°</span>
                </div>
                <input
                    id={rotationId}
                    type="range"
                    min={-45}
                    max={45}
                    value={rotation}
                    onChange={(event) =>
                        onAdjustmentChange({ ...adjustment, rotation: Number(event.currentTarget.value) })
                    }
                    className="w-full accent-neutral-900"
                />
            </div>
        </div>
    );
}
