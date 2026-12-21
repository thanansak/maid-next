"use client";

import { FormDialog, FormDialogFooter } from "@/components/shared/form-dialog";
import { FormContainer } from "@/components/form/form-container";
import { FormInput } from "@/components/form/form-input";
import type { LeaveTypeData, LeaveTypeFormData } from "@/types/leave-type";

// ============================================================
// Types
// ============================================================

interface LeaveTypeFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  leaveType?: LeaveTypeData | null;
  onSubmit: (data: LeaveTypeFormData) => Promise<unknown>;
}

// ============================================================
// Component
// ============================================================

export function LeaveTypeFormDialog({
  open,
  onOpenChange,
  leaveType,
  onSubmit,
}: LeaveTypeFormDialogProps) {
  const isEditing = !!leaveType;

  const handleSubmit = async (formData: FormData) => {
    const data: LeaveTypeFormData = {
      title: formData.get("title") as string,
      total_days: formData.get("total_days") as string,
      amount_per_day: formData.get("amount_per_day") as string,
    };
    await onSubmit(data);
  };

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title={isEditing ? "แก้ไขข้อมูล" : "เพิ่มข้อมูล"}
      description={isEditing ? "แก้ไขประเภทการลาที่มีอยู่" : "เพิ่มประเภทการลาใหม่"}
    >
      <FormContainer
        key={leaveType?.id ?? "new"}
        onSubmit={handleSubmit}
        onSuccess={() => onOpenChange(false)}
        successMessage={isEditing ? "อัปเดตสำเร็จ" : "เพิ่มสำเร็จ"}
      >
        {({ isSubmitting, fieldErrors }) => (
          <>
            <FormInput
              name="title"
              label="ชื่อประเภทการลา"
              placeholder="เช่น ลากิจ, ลาป่วย"
              defaultValue={leaveType?.title ?? ""}
              required
              error={fieldErrors.title}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormInput
                name="total_days"
                label="จำนวนวันตามสิทธิ์"
                placeholder="เช่น 15"
                defaultValue={leaveType?.total_days?.toString() ?? ""}
                required
                error={fieldErrors.total_days}
              />
              <FormInput
                name="amount_per_day"
                label="จำนวนเงินต่อวัน (บาท)"
                placeholder="เช่น 500"
                defaultValue={leaveType?.amount_per_day?.toString() ?? ""}
                required
                error={fieldErrors.amount_per_day}
              />
            </div>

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
