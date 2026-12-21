"use client";

import { FormDialog, FormDialogFooter } from "@/components/shared/form-dialog";
import { FormContainer } from "@/components/form/form-container";
import { FormInput } from "@/components/form/form-input";
import { useState } from "react";
import type { PositionData, PositionFormData } from "@/types/position";

// ============================================================
// Types
// ============================================================

interface PositionFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  position?: PositionData | null;
  onSubmit: (data: PositionFormData) => Promise<unknown>;
}

// ============================================================
// Component
// ============================================================

export function PositionFormDialog({
  open,
  onOpenChange,
  position,
  onSubmit,
}: PositionFormDialogProps) {
  const isEditing = !!position;

  // Reset key เพื่อ force re-render form เมื่อเปลี่ยน position
  const [prevPosition, setPrevPosition] = useState<PositionData | null>(null);
  if (position !== prevPosition) {
    setPrevPosition(position ?? null);
  }

  const handleSubmit = async (formData: FormData) => {
    const data: PositionFormData = {
      title: formData.get("title") as string,
    };
    await onSubmit(data);
  };

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title={isEditing ? "แก้ไขข้อมูล" : "เพิ่มข้อมูล"}
      description={isEditing ? "แก้ไขตำแหน่งที่มีอยู่" : "เพิ่มตำแหน่งใหม่"}
    >
      <FormContainer
        key={position?.id ?? "new"}
        onSubmit={handleSubmit}
        onSuccess={() => onOpenChange(false)}
        successMessage={isEditing ? "อัปเดตสำเร็จ" : "เพิ่มสำเร็จ"}
      >
        {({ isSubmitting, fieldErrors }) => (
          <>
            <FormInput
              name="title"
              label="ตำแหน่ง"
              placeholder="เช่น แม่บ้าน, พี่เลี้ยงเด็ก"
              defaultValue={position?.title ?? ""}
              required
              error={fieldErrors.title}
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
