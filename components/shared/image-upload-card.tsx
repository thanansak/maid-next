"use client";

import { useRef } from "react";
import Image from "next/image";

// ============================================================
// Types
// ============================================================

interface ImageUploadCardProps {
  /** Label text */
  label: string;
  /** Description text */
  description: string;
  /** Current image URL to preview */
  imageUrl: string | null;
  /** Preview image width */
  imageWidth: number;
  /** Preview image height */
  imageHeight: number;
  /** Accepted file types (default: "image/*") */
  accept?: string;
  /** Called when a file is selected */
  onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

// ============================================================
// Component
// ============================================================

export function ImageUploadCard({
  label,
  description,
  imageUrl,
  imageWidth,
  imageHeight,
  accept = "image/*",
  onFileChange,
}: ImageUploadCardProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="space-y-3">
      <div>
        <p className="text-sm font-medium">{label}</p>
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>
      <div
        className="group relative flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-muted-foreground/20 bg-muted/30 p-6 transition-colors hover:border-primary/40 hover:bg-muted/50 cursor-pointer"
        onClick={() => inputRef.current?.click()}
      >
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={label}
            width={imageWidth}
            height={imageHeight}
            className="rounded-lg object-contain"
            unoptimized
          />
        ) : (
          <div
            className="flex items-center justify-center rounded-lg bg-muted text-muted-foreground"
            style={{ width: imageWidth, height: imageHeight }}
          >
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
              className="opacity-40"
            >
              <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
              <circle cx="9" cy="9" r="2" />
              <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
            </svg>
          </div>
        )}
        <p className="text-xs text-muted-foreground group-hover:text-primary transition-colors">
          คลิกเพื่อเลือกไฟล์
        </p>
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          className="hidden"
          onChange={onFileChange}
        />
      </div>
    </div>
  );
}
