import { useId, useState } from "react";


type FaceEditorProps = {
    imageUrl: string;
}
export default function FaceEditor( {imageUrl }: FaceEditorProps){
    const [scale, setScale] = useState(100);
    const scaleId = useId();
    const [rotation, setRotation] = useState(0);
    const rotationId = useId();
    return(
        <div className="space-y-4">
            <p className="text-sm text-neutral-600">
                Adjust your face before using it.
            </p>
            <div className="flex h-64 items-center justify-center overflow-hidden rounded-xl bg-neutral-100">
                <img
                src={imageUrl}
                alt="Face being edited"
                className="max-h-full max-w-full object-contain"
                style={{ transform: `rotate(${rotation}deg) scale(${scale / 100})`,}}
                />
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
                    onChange={(event) => setScale(Number(event.currentTarget.value))}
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
                    onChange={(event) => setRotation(Number(event.currentTarget.value))}
                    className="w-full accent-neutral-900"
                />
            </div>
        </div>
    );
}
