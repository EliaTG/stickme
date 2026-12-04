import {
  MotionDialog,
  MotionDialogTrigger,
  MotionDialogContent,
  MotionDialogHeader,
  MotionDialogTitle,
  MotionDialogBody,
  MotionDialogFooter,
  MotionDialogClose,
} from "./ui/motion-dialog";
import { Plus, ImagePlus } from "lucide-react";
import { useId, useState, useEffect } from "react";
import FaceEditor from "./FaceEditor";
import type { AppliedFace, FaceAdjustment } from "./FaceImage";

type FaceUploadProps = {
    onApplyFace: (face: AppliedFace) => void;
};

const DEFAULT_ADJUSTMENT: FaceAdjustment = { scale: 100, rotation: 0 };

export default function FaceUpload({ onApplyFace }: FaceUploadProps) {
    return (
        <MotionDialog animation="blur">
            <MotionDialogTrigger asChild>
                <button type="button" className="flex h-11 w-[138px] shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#F7F5F0] px-4 text-sm text-[#24211F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:w-auto">
                    <Plus size={16} aria-hidden="true" />
                    <span>Add face</span>
                </button>
            </MotionDialogTrigger>
            <MotionDialogContent className="rounded-[22px] border border-neutral-200 bg-[#FAFAFA] p-6 text-left shadow-none">
                <FaceUploadDraft onApplyFace={onApplyFace} />
            </MotionDialogContent>
        </MotionDialog>
    );
}

function FaceUploadDraft({ onApplyFace }: FaceUploadProps) {
    const inputId = useId();
    const [error, setError] = useState("");
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState("");
    const [step, setStep] = useState<"upload" | "edit">("upload");
    const [adjustment, setAdjustment] = useState(DEFAULT_ADJUSTMENT);

    useEffect(() => {
        if (!selectedFile) {
            setPreviewUrl("");
            return;
        }

        const imageUrl = URL.createObjectURL(selectedFile);
        setPreviewUrl(imageUrl);

        return () => URL.revokeObjectURL(imageUrl);
    }, [selectedFile]);

    function handleImageChange(event: React.ChangeEvent<HTMLInputElement>) {
        const file = event.currentTarget.files?.[0];
        setError("");
        if (!file) return;
        const allowedTypes = ["image/png", "image/jpeg", "image/webp"];

        if (!allowedTypes.includes(file.type)) {
            setError("Choose a PNG, JPG or WebP image.");
            event.currentTarget.value = "";
            return;
        }

        if (file.size > 10 * 1024 * 1024) {
            setError("Your image must be 10 MB or smaller.");
            event.currentTarget.value = "";
            return;
        }
        setSelectedFile(file);
        setAdjustment(DEFAULT_ADJUSTMENT);
    }

    return (
        <>
                    <MotionDialogHeader>
                        <MotionDialogTitle className="flex items-start text-xl font-normal leading-normal"> 
                            {step === "upload" ? "Add your face" : "Make it fit"}
                        </MotionDialogTitle>
                    </MotionDialogHeader>
              <MotionDialogBody className="pt-10 pb-3 text-left">
                {step === "upload" ? (
                  <>
                    <label className="mb-2 flex min-h-40 cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border border-neutral-300 bg-neutral-100 p-6 text-center hover:bg-neutral-200/60 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-neutral-900"
                        htmlFor={inputId}
                    >
                        {previewUrl ? (
                            <img
                                src={previewUrl}
                                alt="Selected face preview"
                                className="h-40 w-full rounded-lg object-contain"
                                onError={() => {
                                    setError("That image could not be opened. Choose another image.");
                                    setSelectedFile(null);
                                }}
                            />
                        ) : (
                            <>
                                <ImagePlus size={28} aria-hidden="true" />
                                <span className="text-sm">Upload your photo</span>
                                <span className="text-xs text-neutral-600">
                                    PNG, JPG or WebP · up to 10 MB
                                </span>
                            </>
                        )}

                        <input
                            type="file"
                            id={inputId}    
                            accept="image/png,image/jpeg,image/webp"
                            className="sr-only"

                            onChange={handleImageChange}
                        />
                    </label>
                    <p
                      className="text-neutral-600 w-full py-3 text-xs transition-colors"
                    >
                        Use a transparent PNG for the best cutout effect.
                    </p>
                    <p
                      className="text-neutral-600 w-full py-3 text-xs transition-colors"
                    >
                        Your photo stays in your browser.
                    </p>
                  </>
                ) : (
                    <FaceEditor
                        imageUrl={previewUrl}
                        adjustment={adjustment}
                        onAdjustmentChange={setAdjustment}
                    />
                )}
                </MotionDialogBody>
                <MotionDialogFooter>
                    {step === "upload" && !previewUrl && (
                        <label
                            htmlFor={inputId}
                            className=" flex min-h-11 w-full cursor-pointer items-center justify-center rounded-full bg-[#24211F] px-5 py-3 text-sm text-white"
                        >
                            Choose image
                        </label>
                    )}
                    {step === "upload" && previewUrl && !error && (
                    <button
                        type="button"
                        onClick={() => setStep("edit")}
                        className="min-h-11 w-full cursor-pointer rounded-full bg-[#24211F] px-5 py-3 text-sm text-white"
                    >
                        Continue
                    </button>
                    )}
                    {/* Button para regresar */}
                   {step === "edit" && (
                    <div className="flex w-full gap-3">
                        <button
                        type="button"
                        onClick={() => setStep("upload")}
                        className="min-h-11 flex-1 cursor-pointer rounded-full bg-neutral-200 px-5 py-3 text-sm text-neutral-900"
                        >
                        Back
                        </button>

                        <MotionDialogClose asChild>
                            <button
                                type="button"
                                disabled={!selectedFile || !previewUrl}
                                onClick={() => {
                                    if (selectedFile && previewUrl) {
                                        onApplyFace({ file: selectedFile, ...adjustment });
                                    }
                                }}
                                className="min-h-11 flex-[2.5] cursor-pointer rounded-full bg-[#24211F] px-5 py-3 text-sm text-white"
                            >
                                Use this face
                            </button>
                        </MotionDialogClose>
                    </div>
                    )}
                </MotionDialogFooter>
                {error && (
                <p role="alert" className="mt-2 text-sm text-red-600">
                    {error}
                </p>
                )}
        </>
    );
}
