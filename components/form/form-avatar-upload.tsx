"use client";

import { useState, useCallback, useRef } from "react";
import { FilePond, registerPlugin } from "react-filepond";
import type { FilePondFile } from "filepond";

// FilePond core styles
import "filepond/dist/filepond.min.css";

// Plugins
import FilePondPluginImagePreview from "filepond-plugin-image-preview";
import "filepond-plugin-image-preview/dist/filepond-plugin-image-preview.css";
import FilePondPluginFileValidateType from "filepond-plugin-file-validate-type";
import FilePondPluginFileValidateSize from "filepond-plugin-file-validate-size";
import FilePondPluginImageCrop from "filepond-plugin-image-crop";
import FilePondPluginImageResize from "filepond-plugin-image-resize";
import FilePondPluginImageTransform from "filepond-plugin-image-transform";
import FilePondPluginImageExifOrientation from "filepond-plugin-image-exif-orientation";

// Theme (reuse the profile avatar styles)
import "@/components/profile/profile-avatar-upload.css";

// Crop dialog
import { ImageCropDialog } from "@/components/profile/image-crop-dialog";
import { Button } from "@/components/ui/button";

// ============================================================
// Plugin Registration
// ============================================================

registerPlugin(
  FilePondPluginImagePreview,
  FilePondPluginFileValidateType,
  FilePondPluginFileValidateSize,
  FilePondPluginImageCrop,
  FilePondPluginImageResize,
  FilePondPluginImageTransform,
  FilePondPluginImageExifOrientation
);

// ============================================================
// Helpers
// ============================================================

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// ============================================================
// Types
// ============================================================

interface FormAvatarUploadProps {
  /** Called when avatar changes — returns base64 data URL or null */
  onAvatarChange: (dataUrl: string | null) => void;
  /** Existing avatar URL to display */
  existingAvatarUrl?: string | null;
  /** Label text */
  label?: string;
}

// ============================================================
// Component
// ============================================================

export function FormAvatarUpload({
  onAvatarChange,
  existingAvatarUrl,
  label = "รูปโปรไฟล์",
}: FormAvatarUploadProps) {
  const [cropDialogOpen, setCropDialogOpen] = useState(false);
  const [rawImageSrc, setRawImageSrc] = useState<string | null>(null);
  const [croppedFiles, setCroppedFiles] = useState<File[]>([]);
  const pondRef = useRef<FilePond | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const isCroppedFileRef = useRef(false);
  const isRemovingRawRef = useRef(false);
  const isRecroppingRef = useRef(false);

  const hasCroppedImage = croppedFiles.length > 0;

  // Show existing avatar when user has one and hasn't cropped a new one
  const showExistingAvatar = !!existingAvatarUrl && !hasCroppedImage;

  // Hidden file input handler — used when clicking existing avatar
  const handleFileInputChange = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      const dataUrl = await fileToDataUrl(file);
      setRawImageSrc(dataUrl);
      setCropDialogOpen(true);

      // Reset input so the same file can be selected again
      e.target.value = "";
    },
    []
  );

  // Click handler for existing avatar / change button
  const handlePickFile = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  // FilePond: when user adds a file via drag/drop or browse
  const handleAddFile = useCallback(
    async (error: unknown, file: FilePondFile) => {
      if (error || !file) return;
      if (isCroppedFileRef.current) {
        isCroppedFileRef.current = false;
        return;
      }

      const rawFile = file.file as File;
      const dataUrl = await fileToDataUrl(rawFile);
      setRawImageSrc(dataUrl);
      setCropDialogOpen(true);

      isRemovingRawRef.current = true;
      pondRef.current?.removeFile(file.id);
    },
    []
  );

  const handleCropComplete = useCallback(
    (result: { file: File; dataUrl: string }) => {
      setCropDialogOpen(false);

      isRecroppingRef.current = true;
      isCroppedFileRef.current = true;

      setCroppedFiles([result.file]);
      onAvatarChange(result.dataUrl);
    },
    [onAvatarChange]
  );

  const handleCropClose = useCallback(() => {
    setCropDialogOpen(false);
    if (croppedFiles.length === 0) {
      setRawImageSrc(null);
    }
  }, [croppedFiles.length]);

  const handleReEdit = useCallback(() => {
    if (rawImageSrc) {
      setCropDialogOpen(true);
    }
  }, [rawImageSrc]);

  const handleRemoveFile = useCallback(() => {
    if (isRemovingRawRef.current) {
      isRemovingRawRef.current = false;
      return;
    }
    if (isRecroppingRef.current) {
      isRecroppingRef.current = false;
      return;
    }

    setCroppedFiles([]);
    setRawImageSrc(null);
    onAvatarChange(null);
  }, [onAvatarChange]);

  return (
    <div className="flex flex-col items-center gap-2">
      {/* Hidden file input for direct file picking */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileInputChange}
        className="hidden"
      />

      {label && (
        <label className="text-sm font-medium leading-none">{label}</label>
      )}

      {/* Existing avatar — click to open file picker directly */}
      {showExistingAvatar && (
        <button
          type="button"
          onClick={handlePickFile}
          className="group relative w-[120px] h-[120px] rounded-full overflow-hidden border-2 border-dashed border-transparent hover:border-primary/30 transition-all cursor-pointer"
        >
          <img
            src={existingAvatarUrl}
            alt="Avatar"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white gap-1">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
              <circle cx="12" cy="13" r="4" />
            </svg>
            <span className="text-xs font-medium">เปลี่ยนรูป</span>
          </div>
        </button>
      )}

      {/* FilePond — always mounted, hidden when showing existing avatar */}
      <div style={{ display: showExistingAvatar ? "none" : undefined }}>
        <div className="profile-avatar-pond" style={{ transform: "scale(0.7)", transformOrigin: "top center", marginBottom: "-50px" }}>
          <FilePond
            ref={pondRef}
            name="avatar"
            files={croppedFiles}
            allowMultiple={false}
            maxFiles={1}
            acceptedFileTypes={["image/*"]}
            maxFileSize="2MB"
            labelIdle='<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg><div class="filepond--label-text">เลือกรูป</div>'
            onaddfile={handleAddFile}
            onremovefile={handleRemoveFile}
            server={undefined}
            credits={false}
            imagePreviewHeight={120}
            imageCropAspectRatio="1:1"
            imageResizeTargetWidth={200}
            imageResizeTargetHeight={200}
            stylePanelLayout="compact circle"
            styleLoadIndicatorPosition="center bottom"
            styleProgressIndicatorPosition="right bottom"
            styleButtonRemoveItemPosition="left bottom"
            styleButtonProcessItemPosition="right bottom"
          />
        </div>

          {/* Edit / Change buttons */}
          {hasCroppedImage && (
            <div className="flex gap-2">
              {rawImageSrc && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleReEdit}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="12"
                    height="12"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
                    <path d="m15 5 4 4" />
                  </svg>
                  แก้ไขรูป
                </Button>
              )}
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handlePickFile}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                  <circle cx="12" cy="13" r="4" />
                </svg>
                เปลี่ยนรูป
              </Button>
            </div>
          )}
        </div>

      <ImageCropDialog
        imageSrc={rawImageSrc}
        open={cropDialogOpen}
        onCropComplete={handleCropComplete}
        onClose={handleCropClose}
      />
    </div>
  );
}
