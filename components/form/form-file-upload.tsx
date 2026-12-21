"use client";

import { useRef, useEffect, useCallback, useState } from "react";
import type {
  FilePondFile,
  FilePondInitialFile,
  FilePondOptions,
} from "filepond";
import { create, registerPlugin, supported, type FilePond } from "filepond";

import {
  FilePreviewModal,
  type FilePreviewData,
} from "@/components/shared/file-preview-modal";
import { useDeviceDetect } from "@/hooks/use-device-detect";
import { getFileCategory, buildPreviewUrl } from "@/lib/file-type";

// FilePond core + plugin styles
import "filepond/dist/filepond.min.css";
import FilePondPluginImagePreview from "filepond-plugin-image-preview";
import "filepond-plugin-image-preview/dist/filepond-plugin-image-preview.css";
import FilePondPluginFileValidateType from "filepond-plugin-file-validate-type";
import FilePondPluginFileValidateSize from "filepond-plugin-file-validate-size";
import FilePondPluginPdfPreview from "filepond-plugin-pdf-preview";
import "filepond-plugin-pdf-preview/dist/filepond-plugin-pdf-preview.min.css";
import FilePondPluginGetFile from "filepond-plugin-get-file";
import "filepond-plugin-get-file/dist/filepond-plugin-get-file.min.css";

// Project theme overrides
import "./filepond-theme.css";

import { Label } from "@/components/ui/label";

// ============================================================
// Plugin Registration (idempotent)
// ============================================================

registerPlugin(
  FilePondPluginImagePreview,
  FilePondPluginFileValidateType,
  FilePondPluginFileValidateSize,
  FilePondPluginPdfPreview,
  FilePondPluginGetFile,
);

// ============================================================
// Constants
// ============================================================

const DEFAULT_LABEL_IDLE =
  'ลากไฟล์มาวางหรือ <span class="filepond--label-action">เลือกไฟล์</span>';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

/** FilePond origin constants — 1 = user-added, others = server/limbo */
const FILEPOND_ORIGIN_INPUT = 1;

// ============================================================
// Types
// ============================================================

export interface InitialFileEntry {
  source: string;
  name?: string;
}

interface FormFileUploadProps {
  /** Field name used as the key in FormData */
  name: string;
  /** Label text displayed above the uploader */
  label: string;
  /** Validation / server error message */
  error?: string;
  /** Show required indicator (*) on label */
  required?: boolean;

  // ── File constraints ──
  allowMultiple?: boolean;
  maxFiles?: number;
  maxFileSize?: string;
  acceptedFileTypes?: string[];

  // ── Display ──
  labelIdle?: string;
  className?: string;
  disabled?: boolean;
  /** Grid layout with N columns (adds .filepond-grid wrapper) */
  gridColumns?: number;
  /** Force items to a fixed aspect ratio, e.g. "0.75" */
  styleItemPanelAspectRatio?: string;

  // ── Plugin options ──
  allowDownload?: boolean;
  allowPdfPreview?: boolean;
  pdfPreviewHeight?: number;

  // ── Initial / existing files ──
  /** FilePond server config override */
  server?: FilePondOptions["server"];
  /** Single existing file URL (e.g. avatar) */
  initialFileUrl?: string | null;
  /** Multiple existing file URLs (e.g. documents) */
  initialFileUrls?: InitialFileEntry[];

  // ── Callbacks ──
  /** Called whenever the file list changes (add/remove) */
  onUpdateFiles?: (files: FilePondFile[]) => void;
  /** Generic remove callback (any file) */
  onRemoveFile?: () => void;
  /** Called when a server-loaded file is removed — receives the source URL */
  onRemoveServerFile?: (source: string) => void;
  /** Legacy: called when the single `initialFileUrl` file is removed */
  onDeleteInitialFile?: (url: string) => void | Promise<void>;
}

// ============================================================
// Helpers
// ============================================================

/** Default server config that proxies load requests through the API. */
function buildDefaultServerConfig(): FilePondOptions["server"] {
  return {
    load: (source, load, error, _progress, _abort) => {
      const url =
        typeof source === "string" && source.startsWith(API_BASE)
          ? source.replace(API_BASE, "")
          : source;

      fetch(url as string)
        .then((res) => {
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          return res.blob();
        })
        .then((blob) => {
          const urlStr = typeof source === "string" ? source : "";
          const fileName = urlStr.split("/").pop() || "file";
          load(new File([blob], fileName, { type: blob.type }));
        })
        .catch((err) => error(err.message ?? "Load failed"));

      return { abort: () => {} };
    },
    remove: (_source, load) => load(),
    revert: null,
  };
}

/** Build the initial files array from props. */
function buildInitialFiles(
  url?: string | null,
  urls?: InitialFileEntry[],
): FilePondInitialFile[] {
  const files: FilePondInitialFile[] = [];

  if (url) {
    files.push({ source: url, options: { type: "local" } });
  }

  if (urls) {
    for (const item of urls) {
      files.push({ source: item.source, options: { type: "local" } });
    }
  }

  return files;
}

// ============================================================
// Component
// ============================================================

export function FormFileUpload({
  name,
  label,
  error,
  required,
  allowMultiple = false,
  maxFiles = 1,
  maxFileSize = "5MB",
  acceptedFileTypes,
  labelIdle,
  server,
  onUpdateFiles,
  onRemoveFile,
  onRemoveServerFile,
  onDeleteInitialFile,
  initialFileUrl,
  initialFileUrls,
  className,
  disabled = false,
  gridColumns,
  allowDownload = false,
  allowPdfPreview = true,
  pdfPreviewHeight = 320,
  styleItemPanelAspectRatio,
}: FormFileUploadProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const pondRef = useRef<FilePond | null>(null);

  // ── Preview modal state ──
  const [previewFile, setPreviewFile] = useState<FilePreviewData | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const { shouldFallbackNewTab } = useDeviceDetect();

  // ── Stable callback refs (avoid re-creating the pond) ──

  const callbackRefs = useRef({
    onUpdateFiles,
    onRemoveFile,
    onRemoveServerFile,
    onDeleteInitialFile,
  });
  callbackRefs.current = {
    onUpdateFiles,
    onRemoveFile,
    onRemoveServerFile,
    onDeleteInitialFile,
  };

  const hasInitialFileRef = useRef(!!initialFileUrl);
  const initialFileUrlRef = useRef(initialFileUrl);

  // ── Create / destroy FilePond ──

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !supported()) return;

    const el = document.createElement("div");
    container.appendChild(el);

    const pond = create(el, {
      name,
      allowMultiple,
      maxFiles: allowMultiple ? maxFiles : 1,
      maxFileSize,
      acceptedFileTypes,
      labelIdle: labelIdle ?? DEFAULT_LABEL_IDLE,
      server: server ?? buildDefaultServerConfig(),
      disabled,
      credits: false,
      files: buildInitialFiles(initialFileUrl, initialFileUrls),

      // Plugin options
      allowPdfPreview,
      pdfPreviewHeight,
      allowDownloadByUrl: allowDownload,
      ...(styleItemPanelAspectRatio ? { styleItemPanelAspectRatio } : {}),

      // Callbacks
      onupdatefiles: (items: FilePondFile[]) => {
        callbackRefs.current.onUpdateFiles?.(items);
      },
      onremovefile: (_error: unknown, file: FilePondFile) => {
        // Notify parent about server-loaded file removal
        if (
          file.origin !== FILEPOND_ORIGIN_INPUT &&
          file.source &&
          typeof file.source === "string"
        ) {
          callbackRefs.current.onRemoveServerFile?.(file.source);
        }

        // Legacy single-file deletion callback
        if (hasInitialFileRef.current && initialFileUrlRef.current) {
          hasInitialFileRef.current = false;
          callbackRefs.current.onDeleteInitialFile?.(
            initialFileUrlRef.current,
          );
        }

        callbackRefs.current.onRemoveFile?.();
      },
    } as Record<string, unknown>);

    pondRef.current = pond;

    // FilePond sometimes ignores allowMultiple on create with div element
    if (allowMultiple) {
      requestAnimationFrame(() => {
        pond.setOptions({ allowMultiple: true, maxFiles });
      });
    }

    return () => {
      // Move element to a detached node before destroying to avoid
      // React reconciliation issues
      const bin = document.createElement("div");
      if (pond.element) bin.append(pond.element);
      pond.destroy();
      pondRef.current = null;
      container.innerHTML = "";
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Click-to-preview: event delegation on container ──

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;

      // Only intercept clicks on the file name text
      const fileInfoMain = target.closest(
        ".filepond--file-info-main",
      ) as HTMLElement | null;
      if (!fileInfoMain) return;

      // Find the parent .filepond--item to identify which file was clicked
      const itemElement = target.closest(".filepond--item") as HTMLElement | null;
      if (!itemElement) return;

      const pond = pondRef.current;
      if (!pond) return;

      // Get the FilePond file matching the clicked item's id
      // FilePond sets element id as "filepond--item-{id}"
      const rawItemId = itemElement.getAttribute("id");
      const itemId = rawItemId?.replace("filepond--item-", "") ?? "";
      const files = pond.getFiles();
      const pondFile = files.find((f) => f.id === itemId);
      if (!pondFile) return;

      // Build URL for preview
      const source = pondFile.source;
      let url: string | null = null;
      let fileName = pondFile.filename || "file";

      // Always create a blob URL from the actual file data.
      // FilePond loads server files into pondFile.file via the `load` config,
      // so both user-added and server-loaded files have file data available.
      // Using a blob URL avoids cross-origin / Brave Shields blocking issues.
      const fileObj = pondFile.file;
      if (fileObj instanceof File || fileObj instanceof Blob) {
        url = URL.createObjectURL(fileObj);
      }

      // Fallback: try source URL (for edge cases where file data isn't loaded)
      if (!url && typeof source === "string") {
        url = buildPreviewUrl(source);
      }

      if (typeof source === "string") {
        fileName = source.split("/").pop() || fileName;
      }

      if (!url) return;

      // Mobile / iOS → open in new tab
      if (shouldFallbackNewTab) {
        window.open(url, "_blank", "noopener,noreferrer");
        return;
      }

      // Desktop → open modal
      let category = getFileCategory(pondFile.file as File | null);
      if (category === "unknown") {
        category = getFileCategory(typeof source === "string" ? source : null);
      }
      // Last resort: try detecting from the file name itself
      if (category === "unknown") {
        category = getFileCategory(fileName);
      }

      setPreviewFile({ url, name: fileName, category });
      setPreviewOpen(true);
    };

    container.addEventListener("click", handleClick);
    return () => container.removeEventListener("click", handleClick);
  }, [shouldFallbackNewTab]);

  // ── Sync dynamic props to the running instance ──

  useEffect(() => {
    const pond = pondRef.current;
    if (!pond) return;

    pond.setOptions({
      allowMultiple,
      maxFiles: allowMultiple ? maxFiles : 1,
      maxFileSize,
      acceptedFileTypes,
      labelIdle: labelIdle ?? DEFAULT_LABEL_IDLE,
      disabled,
    });
  }, [allowMultiple, maxFiles, maxFileSize, acceptedFileTypes, labelIdle, disabled]);

  // ── CSS classes ──

  const wrapperClass = useCallback(() => {
    return [className, gridColumns ? "filepond-grid" : ""]
      .filter(Boolean)
      .join(" ") || undefined;
  }, [className, gridColumns]);

  // ── Cleanup object URLs on unmount ──

  const handlePreviewClose = useCallback(
    (open: boolean) => {
      if (!open && previewFile?.url.startsWith("blob:")) {
        URL.revokeObjectURL(previewFile.url);
      }
      setPreviewOpen(open);
      if (!open) setPreviewFile(null);
    },
    [previewFile],
  );

  return (
    <div className={wrapperClass()} data-invalid={!!error || undefined}>
      <div className="space-y-2">
        <Label htmlFor={name}>
          {label}
          {required && <span className="text-destructive">*</span>}
        </Label>

        <div ref={containerRef} />

        {error && <p className="text-sm text-destructive">{error}</p>}
      </div>

      {/* File Preview Modal */}
      <FilePreviewModal
        file={previewFile}
        open={previewOpen}
        onOpenChange={handlePreviewClose}
      />
    </div>
  );
}
