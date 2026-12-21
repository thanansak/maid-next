"use client";

import { useState, useCallback } from "react";
import Cropper from "react-easy-crop";
import type { Area } from "react-easy-crop";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

// ============================================================
// Types
// ============================================================

interface ImageCropDialogProps {
    /** The image source URL (object URL or data URL) */
    imageSrc: string | null;
    /** Whether the dialog is open */
    open: boolean;
    /** Called when user confirms the crop */
    onCropComplete: (result: { file: File; dataUrl: string }) => void;
    /** Called when dialog is closed/cancelled */
    onClose: () => void;
    /** Aspect ratio (default: 1 for square) */
    aspectRatio?: number;
    /** Output width in pixels (default: 400) */
    outputWidth?: number;
    /** Output height in pixels (default: 400) */
    outputHeight?: number;
}

// ============================================================
// Helpers
// ============================================================

/**
 * Create a cropped image File from canvas, with rotation support.
 */
async function getCroppedImage(
  imageSrc: string,
  pixelCrop: Area,
  rotation: number,
  outputWidth: number,
  outputHeight: number
): Promise<{ file: File; dataUrl: string }> {
  const image = await createImage(imageSrc);

  // Step 1: Create a canvas with the full rotated image
  const rotRad = (rotation * Math.PI) / 180;
  const { width: rotW, height: rotH } = getRotatedSize(
    image.width,
    image.height,
    rotation
  );

  const rotCanvas = document.createElement("canvas");
  const rotCtx = rotCanvas.getContext("2d")!;
  rotCanvas.width = rotW;
  rotCanvas.height = rotH;

  // Move to center, rotate, draw image centered
  rotCtx.translate(rotW / 2, rotH / 2);
  rotCtx.rotate(rotRad);
  rotCtx.drawImage(image, -image.width / 2, -image.height / 2);

  // Step 2: Crop the specified area from the rotated image
  const cropCanvas = document.createElement("canvas");
  const cropCtx = cropCanvas.getContext("2d")!;
  cropCanvas.width = outputWidth;
  cropCanvas.height = outputHeight;

  cropCtx.drawImage(
    rotCanvas,
    pixelCrop.x,
    pixelCrop.y,
    pixelCrop.width,
    pixelCrop.height,
    0,
    0,
    outputWidth,
    outputHeight
  );

  // Get base64 data URL
  const dataUrl = cropCanvas.toDataURL("image/jpeg", 0.92);

  // Also create a File for FilePond display
  const file = await new Promise<File>((resolve) => {
    cropCanvas.toBlob(
      (blob) => {
        resolve(new File([blob!], "avatar.jpg", { type: "image/jpeg" }));
      },
      "image/jpeg",
      0.92
    );
  });

  return { file, dataUrl };
}

/** Calculate bounding box size after rotating an image */
function getRotatedSize(
  width: number,
  height: number,
  rotation: number
): { width: number; height: number } {
  const rotRad = (rotation * Math.PI) / 180;
  return {
    width:
      Math.abs(Math.cos(rotRad) * width) +
      Math.abs(Math.sin(rotRad) * height),
    height:
      Math.abs(Math.sin(rotRad) * width) +
      Math.abs(Math.cos(rotRad) * height),
  };
}

function createImage(url: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
        const image = new Image();
        image.addEventListener("load", () => resolve(image));
        image.addEventListener("error", (error) => reject(error));
        image.crossOrigin = "anonymous";
        image.src = url;
    });
}

// ============================================================
// Component
// ============================================================

export function ImageCropDialog({
    imageSrc,
    open,
    onCropComplete,
    onClose,
    aspectRatio = 1,
    outputWidth = 400,
    outputHeight = 400,
}: ImageCropDialogProps) {
    const [crop, setCrop] = useState({ x: 0, y: 0 });
    const [zoom, setZoom] = useState(1);
    const [rotation, setRotation] = useState(0);
    const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);
    const [isSaving, setIsSaving] = useState(false);

    const handleCropComplete = useCallback(
        (_croppedArea: Area, croppedAreaPixels: Area) => {
            setCroppedAreaPixels(croppedAreaPixels);
        },
        []
    );

    const handleConfirm = async () => {
        if (!imageSrc || !croppedAreaPixels) return;

        setIsSaving(true);
        try {
            const result = await getCroppedImage(
                imageSrc,
                croppedAreaPixels,
                rotation,
                outputWidth,
                outputHeight
            );
            onCropComplete(result);
        } finally {
            setIsSaving(false);
        }
    };

    const handleReset = () => {
        setCrop({ x: 0, y: 0 });
        setZoom(1);
        setRotation(0);
    };

    return (
        <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
            <DialogContent className="sm:max-w-lg" showCloseButton={false}>
                <DialogHeader>
                    <DialogTitle>ปรับแต่งรูปโปรไฟล์</DialogTitle>
                    <DialogDescription>
                        ซูม หมุน และจัดตำแหน่งรูปภาพตามต้องการ
                    </DialogDescription>
                </DialogHeader>

                {/* Crop area */}
                <div className="relative h-[300px] w-full overflow-hidden rounded-2xl bg-black/5 dark:bg-white/5">
                    {imageSrc && (
                        <Cropper
                            image={imageSrc}
                            crop={crop}
                            zoom={zoom}
                            rotation={rotation}
                            aspect={aspectRatio}
                            cropShape="round"
                            showGrid={false}
                            onCropChange={setCrop}
                            onZoomChange={setZoom}
                            onRotationChange={setRotation}
                            onCropComplete={handleCropComplete}
                        />
                    )}
                </div>

                {/* Controls */}
                <div className="space-y-3">
                    {/* Zoom */}
                    <div className="flex items-center gap-3">
                        <label className="text-sm font-medium w-12 shrink-0">ซูม</label>
                        <input
                            type="range"
                            min={1}
                            max={3}
                            step={0.05}
                            value={zoom}
                            onChange={(e) => setZoom(Number(e.target.value))}
                            className="w-full h-1.5 rounded-full appearance-none bg-input accent-primary cursor-pointer"
                        />
                    </div>

                    {/* Rotation */}
                    <div className="flex items-center gap-3">
                        <label className="text-sm font-medium w-12 shrink-0">หมุน</label>
                        <input
                            type="range"
                            min={0}
                            max={360}
                            step={1}
                            value={rotation}
                            onChange={(e) => setRotation(Number(e.target.value))}
                            className="w-full h-1.5 rounded-full appearance-none bg-input accent-primary cursor-pointer"
                        />
                    </div>
                </div>

                {/* Actions */}
                <DialogFooter>
                    <Button variant="ghost" size="sm" onClick={handleReset}>
                        รีเซ็ต
                    </Button>
                    <div className="flex gap-2 ml-auto">
                        <Button variant="outline" onClick={onClose}>
                            ยกเลิก
                        </Button>
                        <Button onClick={handleConfirm} disabled={isSaving}>
                            {isSaving ? "กำลังบันทึก..." : "ยืนยัน"}
                        </Button>
                    </div>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
