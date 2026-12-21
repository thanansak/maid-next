"use client";

import { FormDialog, FormDialogFooter } from "@/components/shared/form-dialog";
import { FormContainer } from "@/components/form/form-container";
import { FormInput } from "@/components/form/form-input";
import { useState } from "react";
import type { EducationLevelData, EducationLevelFormData } from "@/types/education-level";

// ============================================================
// Types
// ============================================================

interface EducationLevelFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  educationLevel?: EducationLevelData | null;
  onSubmit: (data: EducationLevelFormData) => Promise<unknown>;
}

// ============================================================
// Component
// ============================================================

export function EducationLevelFormDialog({
  open,
  onOpenChange,
  educationLevel,
  onSubmit,
}: EducationLevelFormDialogProps) {
  const isEditing = !!educationLevel;

  const [prevLevel, setPrevLevel] = useState<EducationLevelData | null>(null);
  if (educationLevel !== prevLevel) {
    setPrevLevel(educationLevel ?? null);
  }

  const handleSubmit = async (formData: FormData) => {
    const data: EducationLevelFormData = {
      title: formData.get("title") as string,
    };
    await onSubmit(data);
  };

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title={isEditing ? "แก้ไขข้อมูล" : "เพิ่มข้อมูล"}
      description={isEditing ? "แก้ไขระดับการศึกษาที่มีอยู่" : "เพิ่มระดับการศึกษาใหม่"}
    >
      <FormContainer
        key={educationLevel?.id ?? "new"}
        onSubmit={handleSubmit}
        onSuccess={() => onOpenChange(false)}
        successMessage={isEditing ? "อัปเดตสำเร็จ" : "เพิ่มสำเร็จ"}
      >
        {({ isSubmitting, fieldErrors }) => (
          <>
            <FormInput
              name="title"
              label="ระดับการศึกษา"
              placeholder="เช่น ปริญญาตรี"
              defaultValue={educationLevel?.title ?? ""}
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
