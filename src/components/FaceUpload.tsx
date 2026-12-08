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
import { useEffect, useId, useRef, useState } from "react";
import FaceEditor from "./FaceEditor";
import type { AppliedFace, FaceAdjustment } from "./FaceImage";

type FaceUploadDraftProps = {
    onApplyFace: (face: AppliedFace) => void;
    isReplacing: boolean;
};

type FaceUploadProps = Pick<FaceUploadDraftProps, "onApplyFace"> & {
    face: AppliedFace | null;
    onResetCharacter: () => void;
};

const DEFAULT_ADJUSTMENT: FaceAdjustment = { scale: 100, rotation: 0 };
const faceButtonClass = "flex h-11 w-[138px] shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#F7F5F0] px-4 text-sm text-[#24211F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:w-auto";
const faceOptionClass = "flex h-11 w-full cursor-pointer items-center rounded-xl px-3 text-left text-sm hover:bg-[#EEEEEA] focus-visible:outline-2 focus-visible:outline-[#24211F]";

export default function FaceUpload({ face, onApplyFace, onResetCharacter }: FaceUploadProps) {
    const picker = useRef<HTMLDetailsElement>(null);
    const addButton = useRef<HTMLButtonElement>(null);
    const dialogOpen = useRef(false);
    const restoreAddFocus = useRef(false);
    const [thumbnail, setThumbnail] = useState("");
    const faceFile = face?.file;

    useEffect(() => {
        if (!faceFile) {
            setThumbnail("");
            return;
        }
        const url = URL.createObjectURL(faceFile);
        setThumbnail(url);
        return () => URL.revokeObjectURL(url);
    }, [faceFile]);

    useEffect(() => {
        if (!face && restoreAddFocus.current) {
            restoreAddFocus.current = false;
            addButton.current?.focus();
        }
    }, [face]);

    useEffect(() => {
        function closeOnOutsidePress(event: PointerEvent) {
            const details = picker.current;
            if (!dialogOpen.current && details?.open && event.target instanceof Node && !details.contains(event.target)) {
                details.open = false;
            }
        }
        document.addEventListener("pointerdown", closeOnOutsidePress);
        return () => document.removeEventListener("pointerdown", closeOnOutsidePress);
    }, []);

    return (
        <MotionDialog animation="blur" onOpenChange={(open) => { dialogOpen.current = open; }}>
            {face ? (
                <details
                    ref={picker}
                    className="relative shrink-0"
                    onBlur={(event) => {
                        if (!dialogOpen.current && event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) {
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
                        aria-label="Face options: Change face"
                        className={`${faceButtonClass} list-none [&::-webkit-details-marker]:hidden sm:px-6`}
                    >
                        {thumbnail && <img src={thumbnail} alt="" className="size-6 shrink-0 rounded-full object-cover" />}
                        <span>Change face</span>
                    </summary>
                    <div className="absolute bottom-full left-0 z-10 mb-3 w-48 rounded-2xl border border-[#D0D0CB] bg-white p-1.5 text-[#171717] shadow-lg sm:right-0 sm:left-auto sm:w-64">
                        <MotionDialogTrigger asChild>
                            <button type="button" className={faceOptionClass}>Change face</button>
                        </MotionDialogTrigger>
                        <button
                            type="button"
                            className={faceOptionClass}
                            onClick={() => {
                                restoreAddFocus.current = true;
                                onResetCharacter();
                            }}
                        >
                            Reset character
                        </button>
                    </div>
                </details>
            ) : (
                <MotionDialogTrigger asChild>
                    <button ref={addButton} type="button" className={faceButtonClass}>
                        <Plus size={16} aria-hidden="true" />
                        <span>Add face</span>
                    </button>
                </MotionDialogTrigger>
            )}
            <MotionDialogContent
                className="rounded-[22px] border border-neutral-200 bg-[#FAFAFA] p-6 text-left shadow-none"
                onCloseAutoFocus={(event) => {
                    const details = picker.current;
                    const summary = details?.querySelector("summary");
                    if (details && summary) {
                        event.preventDefault();
                        details.open = false;
                        summary.focus();
                    }
                }}
            >
                <FaceUploadDraft onApplyFace={onApplyFace} isReplacing={face !== null} />
            </MotionDialogContent>
        </MotionDialog>
    );
}

function FaceUploadDraft({ onApplyFace, isReplacing }: FaceUploadDraftProps) {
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
                            {step === "edit" ? "Make it fit" : isReplacing ? "Change your face" : "Add your face"}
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
