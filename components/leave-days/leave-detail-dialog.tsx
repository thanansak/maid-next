"use client";

import { useState, useCallback } from "react";
import { User, Paperclip } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { DetailField } from "@/components/shared/detail-field";
import {
  FilePreviewModal,
  type FilePreviewData,
} from "@/components/shared/file-preview-modal";
import {
  DocumentFileList,
  type DocumentItem,
} from "@/components/shared/document-file-list";
import { getFileCategory, buildPreviewUrl } from "@/lib/file-type";
import { formatThaiDate } from "@/lib/format";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { LeaveDayData } from "@/types/leave-day";

// ============================================================
// Types
// ============================================================

interface LeaveDetailDialogProps {
  leaveDay: LeaveDayData | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  employeeMap: Record<string, string>;
  leaveTypeMap: Record<string, string>;
  avatarMap: Record<string, string>;
}

// ============================================================
// Component
// ============================================================

/**
 * Dialog แสดงรายละเอียดใบลา — ใช้ร่วมกันในหน้า แจ้งลา และ เข้างาน
 */
export function LeaveDetailDialog({
  leaveDay,
  open,
  onOpenChange,
  employeeMap,
  leaveTypeMap,
  avatarMap,
}: LeaveDetailDialogProps) {
  // ── File preview modal state ──
  const [previewFile, setPreviewFile] = useState<FilePreviewData | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);

  const handleFileClick = useCallback((doc: DocumentItem) => {
    const previewUrl = buildPreviewUrl(doc.url);
    if (!previewUrl) return;

    const category = getFileCategory(doc.name);
    setPreviewFile({ url: previewUrl, name: doc.name, category });
    setPreviewOpen(true);
  }, []);

  const handlePreviewClose = useCallback(
    (nextOpen: boolean) => {
      if (!nextOpen && previewFile?.url.startsWith("blob:")) {
        URL.revokeObjectURL(previewFile.url);
      }
      setPreviewOpen(nextOpen);
      if (!nextOpen) setPreviewFile(null);
    },
    [previewFile],
  );

  const documents = leaveDay?.document_urls ?? [];

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-md overflow-hidden">
          <DialogHeader>
            <DialogTitle>รายละเอียดใบลา</DialogTitle>
          </DialogHeader>
          {leaveDay && (
            <div className="space-y-4 pt-2 min-w-0">
              {/* ── Employee header ── */}
              <div className="flex items-center gap-3">
                {avatarMap[leaveDay.employee_id] ? (
                  <img
                    src={avatarMap[leaveDay.employee_id]}
                    alt=""
                    className="h-12 w-12 rounded-full object-cover ring-2 ring-border"
                  />
                ) : (
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted ring-2 ring-border">
                    <User className="h-6 w-6 text-muted-foreground" />
                  </div>
                )}
                <div>
                  <p className="text-sm font-semibold">
                    {employeeMap[leaveDay.employee_id] ?? "-"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {leaveTypeMap[leaveDay.leave_type_id] ?? "-"}
                  </p>
                </div>
              </div>

              {/* ── Detail fields ── */}
              <div className="grid grid-cols-2 gap-4">
                <DetailField
                  label="วันเริ่มลา"
                  value={formatThaiDate(leaveDay.start_date)}
                />
                <DetailField
                  label="วันสิ้นสุดลา"
                  value={formatThaiDate(leaveDay.end_date)}
                />
                <DetailField
                  label="จำนวนวัน"
                  value={`${leaveDay.total} วัน`}
                />
                <DetailField label="สถานะ">
                  <Badge
                    variant={
                      leaveDay.status === "approved" ? "default" : "destructive"
                    }
                  >
                    {leaveDay.status === "approved" ? "อนุมัติ" : "ไม่อนุมัติ"}
                  </Badge>
                </DetailField>
                {leaveDay.note && (
                  <div className="col-span-2">
                    <DetailField label="หมายเหตุ" value={leaveDay.note} />
                  </div>
                )}
              </div>

              {/* ── Attached files section ── */}
              <div className="space-y-2 border-t pt-4">
                <div className="flex items-center gap-2">
                  <Paperclip className="h-4 w-4 text-muted-foreground" />
                  <p className="text-xs font-medium text-muted-foreground">
                    ไฟล์แนบ
                  </p>
                </div>

                <DocumentFileList
                  documents={documents}
                  onPreview={handleFileClick}
                  emptyMessage="ไม่มีไฟล์แนบ"
                />
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* File Preview Modal */}
      <FilePreviewModal
        file={previewFile}
        open={previewOpen}
        onOpenChange={handlePreviewClose}
      />
    </>
  );
}
