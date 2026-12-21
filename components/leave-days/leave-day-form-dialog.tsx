"use client";

import { FormDialog, FormDialogFooter } from "@/components/shared/form-dialog";
import { FormContainer } from "@/components/form/form-container";
import { FormInput } from "@/components/form/form-input";
import { FormFileUpload } from "@/components/form/form-file-upload";
import { DateRangePicker } from "@/components/shared/date-range-picker";
import { ComboboxSelect } from "@/components/shared/combobox-select";
import { useState, useEffect } from "react";
import { fetchLeaveDayFormOptions } from "@/services/leave-day-options";
import type { LeaveDayFormOptions } from "@/services/leave-day-options";
import type { LeaveDayData, LeaveDayFormData } from "@/types/leave-day";
import { fileToBase64 } from "@/lib/file";

// ============================================================
// Types
// ============================================================

interface LeaveDayFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  leaveDay?: LeaveDayData | null;
  onSubmit: (data: LeaveDayFormData) => Promise<unknown>;
}

// ============================================================
// Helpers
// ============================================================

/** คำนวณจำนวนวันลา (นับรวมวันเริ่มและวันสิ้นสุด) */
function calcTotalDays(start: string | null, end: string | null): number {
  if (!start || !end) return 0;
  const s = new Date(start);
  const e = new Date(end);
  if (e < s) return 0;
  const diffMs = e.getTime() - s.getTime();
  return Math.round(diffMs / (1000 * 60 * 60 * 24)) + 1;
}

// ============================================================
// Component
// ============================================================

export function LeaveDayFormDialog({
  open,
  onOpenChange,
  leaveDay,
  onSubmit,
}: LeaveDayFormDialogProps) {
  const isEditing = !!leaveDay;

  // Form state for custom components (not compatible with FormData)
  const [startDate, setStartDate] = useState<string | null>(leaveDay?.start_date ?? null);
  const [endDate, setEndDate] = useState<string | null>(leaveDay?.end_date ?? null);
  const [leaveTypeId, setLeaveTypeId] = useState<string>(leaveDay?.leave_type_id ?? "");
  const [employeeId, setEmployeeId] = useState<string>(leaveDay?.employee_id ?? "");
  const [status, setStatus] = useState<string>(leaveDay?.status ?? "approved");

  // ค้นหาพนักงาน + จำกัด 20 รายการใน dropdown
  const [employeeSearch, setEmployeeSearch] = useState("");

  // คำนวณจำนวนวันอัตโนมัติ
  const [totalDays, setTotalDays] = useState<number>(
    calcTotalDays(leaveDay?.start_date ?? null, leaveDay?.end_date ?? null)
  );

  // Dropdown options
  const [options, setOptions] = useState<LeaveDayFormOptions | null>(null);

  // Document state
  const [documentFiles, setDocumentFiles] = useState<File[]>([]);
  const [deletedDocumentIds, setDeletedDocumentIds] = useState<number[]>([]);

  useEffect(() => {
    fetchLeaveDayFormOptions().then(setOptions);
  }, []);

  // Sync state when opening for EDIT (leaveDay changes to a different record)
  const [prevLeaveDay, setPrevLeaveDay] = useState<LeaveDayData | null>(null);
  if (leaveDay !== prevLeaveDay) {
    setPrevLeaveDay(leaveDay ?? null);
    setStartDate(leaveDay?.start_date ?? null);
    setEndDate(leaveDay?.end_date ?? null);
    setLeaveTypeId(leaveDay?.leave_type_id ?? "");
    setEmployeeId(leaveDay?.employee_id ?? "");
    setStatus(leaveDay?.status ?? "approved");
    setTotalDays(calcTotalDays(leaveDay?.start_date ?? null, leaveDay?.end_date ?? null));
    setEmployeeSearch("");
  }

  // Reset state every time the dialog opens for a NEW record
  // (leaveDay===null both times → prevLeaveDay guard doesn't fire)
  useEffect(() => {
    if (open && !leaveDay) {
      setStartDate(null);
      setEndDate(null);
      setLeaveTypeId("");
      setEmployeeId("");
      setStatus("approved");
      setTotalDays(0);
      setEmployeeSearch("");
      setDocumentFiles([]);
      setDeletedDocumentIds([]);
    }
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  // เมื่อเปลี่ยนวันเริ่ม: คำนวณใหม่ + reset end ถ้า end < start ใหม่
  const handleStartDateChange = (val: string | null) => {
    setStartDate(val);
    let newEnd = endDate;
    if (val && endDate && endDate < val) {
      setEndDate(null);
      newEnd = null;
    }
    setTotalDays(calcTotalDays(val, newEnd));
  };

  // เมื่อเปลี่ยนวันสิ้นสุด: คำนวณใหม่
  const handleEndDateChange = (val: string | null) => {
    setEndDate(val);
    setTotalDays(calcTotalDays(startDate, val));
  };

  const handleSubmit = async (formData: FormData) => {
    // Convert document files to base64
    const documents = await Promise.all(
      documentFiles.map(async (file) => ({
        data: await fileToBase64(file),
        file_name: file.name,
      })),
    );

    const data: LeaveDayFormData = {
      employee_id:   employeeId,
      leave_type_id: leaveTypeId,
      start_date:    startDate ?? "",
      end_date:      endDate ?? "",
      total:         totalDays,
      note:          formData.get("note") as string,
      status:        status,
      ...(documents.length > 0 ? { documents } : {}),
      ...(deletedDocumentIds.length > 0 ? { delete_document_ids: deletedDocumentIds } : {}),
    };
    await onSubmit(data);
  };

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title={isEditing ? "แก้ไขข้อมูล" : "เพิ่มข้อมูล"}
      description={isEditing ? "แก้ไขการแจ้งลาที่มีอยู่" : "เพิ่มรายการแจ้งลาใหม่"}
    >
      <FormContainer
        key={leaveDay?.id ?? "new"}
        onSubmit={handleSubmit}
        onSuccess={() => onOpenChange(false)}
        successMessage={isEditing ? "อัปเดตสำเร็จ" : "เพิ่มสำเร็จ"}
      >
        {({ isSubmitting, fieldErrors }) => (
          <>
            {/* พนักงาน — เฉพาะ publish + จำกัด 20 รายการ, พิมพ์เพื่อค้นหาเพิ่มเติม */}
            <ComboboxSelect
              label="พนักงาน"
              options={options?.employees ?? []}
              value={employeeId}
              onValueChange={setEmployeeId}
              placeholder="— พิมพ์เพื่อค้นหาพนักงาน —"
              required
              error={fieldErrors.employee_id}
            />

            {/* ประเภทการลา */}
            <ComboboxSelect
              label="ประเภทการลา"
              options={options?.leaveTypes ?? []}
              value={leaveTypeId}
              onValueChange={setLeaveTypeId}
              placeholder="— เลือกประเภทการลา —"
              required
              error={fieldErrors.leave_type_id}
            />

            {/* วันที่ */}
            <div className="col-span-full">
              <DateRangePicker
                label="ช่วงวันที่ลา"
                valueFrom={startDate}
                valueTo={endDate}
                onChange={(from, to) => {
                  handleStartDateChange(from);
                  handleEndDateChange(to);
                }}
                placeholder="เลือกช่วงวันที่ลา"
                required
                error={fieldErrors.start_date || fieldErrors.end_date}
                futureYears={1}
              />
            </div>

            {/* จำนวนวัน (คำนวณอัตโนมัติ) */}
            <div className="space-y-2">
              <label className="text-sm font-medium leading-none">
                จำนวนวัน
                <span className="text-destructive ml-1">*</span>
              </label>
              <div className="flex items-center gap-2 rounded-4xl border bg-input/30 border-input px-3 py-1 h-9 text-sm">
                <span className="flex-1 font-medium text-foreground">
                  {totalDays > 0 ? `${totalDays} วัน` : "—"}
                </span>
                <span className="text-xs text-muted-foreground">
                  คำนวณจากช่วงวันที่เลือก
                </span>
              </div>
              {fieldErrors.total && (
                <p className="text-sm text-destructive">{fieldErrors.total}</p>
              )}
            </div>

            {/* สถานะ */}
            <ComboboxSelect
              label="สถานะ"
              options={options?.statuses ?? []}
              value={status}
              onValueChange={setStatus}
              placeholder="— เลือกสถานะ —"
              required
              error={fieldErrors.status}
            />

            {/* หมายเหตุ */}
            <FormInput
              name="note"
              label="หมายเหตุ"
              placeholder="หมายเหตุเพิ่มเติม (ไม่บังคับ)"
              defaultValue={leaveDay?.note ?? ""}
              error={fieldErrors.note}
            />

            {/* เอกสารแนบ */}
            <FormFileUpload
              name="leave_documents"
              label="แนบไฟล์ (รูปภาพ, PDF)"
              allowMultiple
              maxFiles={10}
              maxFileSize="10MB"
              acceptedFileTypes={["image/*", "application/pdf"]}
              allowDownload
              allowPdfPreview
              pdfPreviewHeight={140}
              initialFileUrls={
                leaveDay?.document_urls?.map((doc) => ({
                  source: doc.url,
                  name: doc.name,
                })) ?? []
              }
              onUpdateFiles={(items) => {
                const newFiles = items
                  .filter((item) => item.origin === 1)
                  .map((item) => item.file as unknown as File);
                setDocumentFiles(newFiles);
              }}
              onRemoveServerFile={(source) => {
                const doc = leaveDay?.document_urls?.find((d) => d.url === source);
                if (doc) {
                  setDeletedDocumentIds((prev) => [...prev, doc.id]);
                }
              }}
            />

            <FormDialogFooter
              isSubmitting={isSubmitting}
              onCancel={() => onOpenChange(false)}
            />
          </>
        )}
      </FormContainer>
    </FormDialog>
  );
}
