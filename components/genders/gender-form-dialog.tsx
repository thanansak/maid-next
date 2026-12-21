"use client";

import { FormDialog, FormDialogFooter } from "@/components/shared/form-dialog";
import { FormContainer } from "@/components/form/form-container";
import { FormInput } from "@/components/form/form-input";
import { useState } from "react";
import type { GenderData, GenderFormData } from "@/types/gender";

// ============================================================
// Types
// ============================================================

interface GenderFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  gender?: GenderData | null;
  onSubmit: (data: GenderFormData) => Promise<unknown>;
}

// ============================================================
// Component
// ============================================================

export function GenderFormDialog({
  open,
  onOpenChange,
  gender,
  onSubmit,
}: GenderFormDialogProps) {
  const isEditing = !!gender;

  // Reset key เพื่อ force re-render form เมื่อเปลี่ยน gender
  const [prevGender, setPrevGender] = useState<GenderData | null>(null);
  if (gender !== prevGender) {
    setPrevGender(gender ?? null);
  }

  const handleSubmit = async (formData: FormData) => {
    const data: GenderFormData = {
      title: formData.get("title") as string,
    };
    await onSubmit(data);
  };

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title={isEditing ? "แก้ไขข้อมูล" : "เพิ่มข้อมูล"}
      description={isEditing ? "แก้ไขเพศที่มีอยู่" : "เพิ่มเพศใหม่"}
    >
      <FormContainer
        key={gender?.id ?? "new"}
        onSubmit={handleSubmit}
        onSuccess={() => onOpenChange(false)}
        successMessage={isEditing ? "อัปเดตสำเร็จ" : "เพิ่มสำเร็จ"}
      >
        {({ isSubmitting, fieldErrors }) => (
          <>
            <FormInput
              name="title"
              label="เพศ"
              placeholder="เช่น ชาย, หญิง"
              defaultValue={gender?.title ?? ""}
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
