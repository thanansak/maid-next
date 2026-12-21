"use client";

import { FileText, Download } from "lucide-react";
import { downloadFile } from "@/lib/file";

// ============================================================
// Types
// ============================================================

export interface DocumentItem {
  /** Unique identifier */
  id: string | number;
  /** Display file name */
  name: string;
  /** URL to preview / download */
  url: string;
}

interface DocumentFileListProps {
  /** List of documents to display */
  documents: DocumentItem[];
  /** Called when user clicks the file name — if omitted, opens in new tab */
  onPreview?: (doc: DocumentItem) => void;
  /** Empty state message */
  emptyMessage?: string;
}

// ============================================================
// Component
// ============================================================

/**
 * Reusable document file list with preview click + download button.
 * Style matches the leave-detail-dialog card design.
 */
export function DocumentFileList({
  documents,
  onPreview,
  emptyMessage = "ไม่มีไฟล์แนบ",
}: DocumentFileListProps) {
  if (documents.length === 0) {
    return <p className="text-sm text-muted-foreground">{emptyMessage}</p>;
  }

  const handlePreview = (doc: DocumentItem) => {
    if (onPreview) {
      onPreview(doc);
    } else {
      window.open(doc.url, "_blank", "noopener,noreferrer");
    }
  };

  const handleDownload = (e: React.MouseEvent, doc: DocumentItem) => {
    e.stopPropagation();
    downloadFile(doc.url, doc.name);
  };

  return (
    <div className="space-y-1.5">
      {documents.map((doc) => (
        <div
          key={doc.id}
          className="flex w-full items-center gap-2.5 rounded-lg border bg-muted/30 px-3 py-2.5 transition-colors hover:bg-muted/60 hover:border-primary/30 group overflow-hidden"
        >
          {/* File icon */}
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary group-hover:bg-primary/20 transition-colors">
            <FileText className="h-4 w-4" />
          </div>

          {/* File name — clickable for preview */}
          <button
            type="button"
            onClick={() => handlePreview(doc)}
            className="min-w-0 flex-1 truncate text-sm font-medium text-left group-hover:text-primary transition-colors cursor-pointer"
          >
            {doc.name}
          </button>

          {/* Preview text */}
          <button
            type="button"
            onClick={() => handlePreview(doc)}
            className="shrink-0 text-xs text-muted-foreground hover:text-primary transition-colors cursor-pointer"
          >
            ดูไฟล์
          </button>

          {/* Download button */}
          <button
            type="button"
            title="ดาวน์โหลด"
            onClick={(e) => handleDownload(e, doc)}
            className="shrink-0 inline-flex items-center justify-center rounded-md h-7 w-7 text-muted-foreground hover:text-primary hover:bg-accent transition-colors"
          >
            <Download className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
