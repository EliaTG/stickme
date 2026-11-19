
type FaceEditorProps = {
    imageUrl: string;
}
export default function FaceEditor( {imageUrl }: FaceEditorProps){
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
                />
            </div>
        </div>
    );
}