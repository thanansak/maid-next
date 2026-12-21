"use client";

import { useState, useCallback, useRef } from "react";
import { FilePond, registerPlugin } from "react-filepond";
import type { FilePondFile } from "filepond";
import { toast } from "sonner";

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

// Theme
import "./profile-avatar-upload.css";

// Crop dialog
import { ImageCropDialog } from "./image-crop-dialog";
import { Button } from "@/components/ui/button";
import { profileService } from "@/services/profile";
import { useAuth } from "@/hooks/useAuth";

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

/** Convert a File to a base64 data URL (never invalidated like object URLs) */
function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// ============================================================
// Component
// ============================================================

export function ProfileAvatarUpload() {
  const { user, refreshUser } = useAuth();
  const [cropDialogOpen, setCropDialogOpen] = useState(false);
  const [rawImageSrc, setRawImageSrc] = useState<string | null>(null);
  const [croppedFiles, setCroppedFiles] = useState<File[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [showFilePond, setShowFilePond] = useState(false);
  const pondRef = useRef<FilePond | null>(null);
  const isCroppedFileRef = useRef(false);
  const isRemovingRawRef = useRef(false);
  const isRecroppingRef = useRef(false);

  const hasCroppedImage = croppedFiles.length > 0;
  const existingAvatarUrl = user?.avatar_url;

  // Show existing avatar or FilePond uploader?
  const shouldShowExistingAvatar =
    !!existingAvatarUrl && !hasCroppedImage && !showFilePond;

  // When user adds a file via FilePond, convert to data URL and open crop dialog
  const handleAddFile = useCallback(
    async (error: unknown, file: FilePondFile) => {
      if (error || !file) return;

      // Skip if this is a cropped file we just added programmatically
      if (isCroppedFileRef.current) {
        isCroppedFileRef.current = false;
        return;
      }

      const rawFile = file.file as File;

      // Convert to data URL — this is stable and won't be revoked by anyone
      const dataUrl = await fileToDataUrl(rawFile);
      setRawImageSrc(dataUrl);
      setCropDialogOpen(true);

      // Remove the raw file from FilePond (we'll add the cropped one instead)
      isRemovingRawRef.current = true;
      pondRef.current?.removeFile(file.id);
    },
    []
  );

  // After cropping, save to API immediately
  const handleCropComplete = useCallback(
    async (result: { file: File; dataUrl: string }) => {
      setCropDialogOpen(false);
      setShowFilePond(false);

      // Mark flags: skip remove (old file) and skip add (new cropped file)
      isRecroppingRef.current = true;
      isCroppedFileRef.current = true;

      // Show cropped file in FilePond immediately
      setCroppedFiles([result.file]);

      // Send to API
      setIsSaving(true);
      try {
        await profileService.updateAvatar(result.dataUrl);
        await refreshUser();
        toast.success("อัปเดตรูปโปรไฟล์สำเร็จ");
      } catch {
        toast.error("ไม่สามารถอัปเดตรูปโปรไฟล์ได้");
      } finally {
        setIsSaving(false);
      }
    },
    [refreshUser]
  );

  // When crop dialog is cancelled
  const handleCropClose = useCallback(() => {
    setCropDialogOpen(false);
    // If no cropped file exists yet, discard the raw image
    if (croppedFiles.length === 0) {
      setRawImageSrc(null);
      setShowFilePond(false);
    }
  }, [croppedFiles.length]);

  // Re-edit: open crop dialog with the original raw image
  const handleReEdit = useCallback(() => {
    if (rawImageSrc) {
      setCropDialogOpen(true);
    }
  }, [rawImageSrc]);

  // When file is removed from FilePond
  const handleRemoveFile = useCallback(() => {
    // Skip cleanup if we're just removing the raw file before crop
    if (isRemovingRawRef.current) {
      isRemovingRawRef.current = false;
      return;
    }

    // Skip cleanup if we're replacing the old crop with a new one
    if (isRecroppingRef.current) {
      isRecroppingRef.current = false;
      return;
    }

    setCroppedFiles([]);
    setRawImageSrc(null);
  }, []);

  // Click on existing avatar → show FilePond to change
  const handleChangeAvatar = () => {
    setShowFilePond(true);
  };

  return (
    <>
      {/* Existing avatar — shown when user has an avatar and hasn't started uploading */}
      {shouldShowExistingAvatar ? (
        <div className="flex flex-col items-center">
          <button
            type="button"
            onClick={handleChangeAvatar}
            className="group relative w-[170px] h-[170px] rounded-full overflow-hidden border-2 border-dashed border-transparent hover:border-primary/30 transition-all cursor-pointer"
          >
            <img
              src={existingAvatarUrl}
              alt="Avatar"
              className="w-full h-full object-cover"
            />
            {/* Hover overlay */}
            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white gap-1">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="24"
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
        </div>
      ) : (
        <>
          {/* FilePond uploader */}
          <div className="profile-avatar-pond">
            <FilePond
              ref={pondRef}
              name="avatar"
              files={croppedFiles}
              allowMultiple={false}
              maxFiles={1}
              acceptedFileTypes={["image/*"]}
              maxFileSize="2MB"
              disabled={isSaving}
              labelIdle='<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg><div class="filepond--label-text">อัปโหลดรูปโปรไฟล์</div>'
              onaddfile={handleAddFile}
              onremovefile={handleRemoveFile}
              server={undefined}
              credits={false}
              imagePreviewHeight={170}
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

          {/* Edit button — visible when a cropped image exists */}
          {hasCroppedImage && rawImageSrc && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleReEdit}
              className="mt-2"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="14"
                height="14"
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
        </>
      )}

      <ImageCropDialog
        imageSrc={rawImageSrc}
        open={cropDialogOpen}
        onCropComplete={handleCropComplete}
        onClose={handleCropClose}
      />
    </>
  );
}
