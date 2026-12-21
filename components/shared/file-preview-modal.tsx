"use client";

import { useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { getFileCategory, type FileCategory } from "@/lib/file-type";
import { useDeviceDetect } from "@/hooks/use-device-detect";

// ============================================================
// Types
// ============================================================

export interface FilePreviewData {
  /** URL that can be rendered in <img> or <iframe> */
  url: string;
  /** Display name shown in the modal header */
  name: string;
  /** Override auto-detection if you already know the type */
  category?: FileCategory;
}

interface FilePreviewModalProps {
  /** The file to preview — `null` means the modal is closed */
  file: FilePreviewData | null;
  /** Controlled open state */
  open: boolean;
  /** Called when the user closes the modal */
  onOpenChange: (open: boolean) => void;
}

// ============================================================
// Sub-components
// ============================================================

function ImagePreview({ url, name }: { url: string; name: string }) {
  return (
    <div className="flex items-center justify-center w-full h-full min-h-0 overflow-auto">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={url}
        alt={name}
        className="max-w-full max-h-full object-contain rounded-lg"
        loading="eager"
      />
    </div>
  );
}

function PdfPreview({ url, name }: { url: string; name: string }) {
  return (
    <object
      data={url}
      type="application/pdf"
      title={name}
      className="w-full h-full min-h-0 rounded-lg"
    >
      {/* Fallback if browser can't render PDF inline */}
      <div className="flex flex-col items-center justify-center gap-4 py-12 text-muted-foreground">
        <p>เบราว์เซอร์ไม่รองรับการแสดง PDF</p>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary underline underline-offset-4 hover:text-primary/80"
        >
          เปิดในแท็บใหม่
        </a>
      </div>
    </object>
  );
}

function UnsupportedPreview({ url }: { url: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-12 text-muted-foreground">
      <p>ไม่สามารถแสดงตัวอย่างไฟล์นี้ได้</p>
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="text-primary underline underline-offset-4 hover:text-primary/80"
      >
        เปิดในแท็บใหม่
      </a>
    </div>
  );
}

// ============================================================
// Main Component
// ============================================================

export function FilePreviewModal({
  file,
  open,
  onOpenChange,
}: FilePreviewModalProps) {
  const { shouldFallbackNewTab } = useDeviceDetect();

  const category = file ? (file.category ?? getFileCategory(file.url)) : null;

  // Mobile / iOS + PDF → open in new tab automatically, then close modal
  useEffect(() => {
    if (open && file && shouldFallbackNewTab && category === "pdf") {
      window.open(file.url, "_blank", "noopener,noreferrer");
      onOpenChange(false);
    }
  }, [open, file, shouldFallbackNewTab, category, onOpenChange]);

  if (!file) return null;

  // Don't render the modal at all for mobile PDF (handled by useEffect above)
  if (shouldFallbackNewTab && category === "pdf") return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="w-[calc(100vw-2rem)] max-w-[calc(100vw-2rem)] h-[calc(100vh-2rem)] max-h-[calc(100vh-2rem)] sm:max-w-[calc(100vw-4rem)] sm:h-[calc(100vh-4rem)] sm:max-h-[calc(100vh-4rem)] flex flex-col overflow-hidden"
        showCloseButton
      >
        <DialogHeader>
          <DialogTitle className="truncate pr-8">{file.name}</DialogTitle>
        </DialogHeader>

        {category === "image" && (
          <ImagePreview url={file.url} name={file.name} />
        )}
        {category === "pdf" && <PdfPreview url={file.url} name={file.name} />}
        {category === "unknown" && <UnsupportedPreview url={file.url} />}
      </DialogContent>
    </Dialog>
  );
}
