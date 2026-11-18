import {
  MotionDialog,
  MotionDialogTrigger,
  MotionDialogContent,
  MotionDialogHeader,
  MotionDialogTitle,
  MotionDialogDescription,
  MotionDialogBody,
  MotionDialogFooter,

} from "./ui/motion-dialog";
import { Plus, Play } from "lucide-react";

export default function FaceUpload(){
    return(
        <MotionDialog animation="blur">
            <MotionDialogTrigger asChild>
                <button type="button" className="flex items-center rounded-full bg-[#F7F5F0] px-4 py-3 text-sm text-[#24211F]">
                    <Plus size={16} aria-hidden="true" />
                    <h3 className="ml-2 items-center">Add face</h3>
                </button>
            </MotionDialogTrigger>
            <MotionDialogContent className="rounded-[22px] border border-neutral-200 bg-[#FAFAFA] p-6 text-left shadow-none">
                    <MotionDialogHeader>
                        <MotionDialogTitle className="pr-8 text-xl font-normal leading-normal"> Add your face</MotionDialogTitle>
                        <MotionDialogDescription className="mt-6 text-sm leading-[1.4] text-neutral-900">
                            Stick Me is a tiny digital toy that turns your face into
                            a very expressive stick figure.
                        </MotionDialogDescription>
                    </MotionDialogHeader>
              <MotionDialogBody className="pt-10 pb-3 text-left">
                  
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
                </MotionDialogBody>
                <MotionDialogFooter>
                    

                </MotionDialogFooter>

            </MotionDialogContent>
        </MotionDialog>
    );
}