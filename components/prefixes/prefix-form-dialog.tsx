"use client";

import { FormDialog, FormDialogFooter } from "@/components/shared/form-dialog";
import { FormContainer } from "@/components/form/form-container";
import { FormInput } from "@/components/form/form-input";
import { useState } from "react";
import type { PrefixData, PrefixFormData } from "@/types/prefix";

// ============================================================
// Types
// ============================================================

interface PrefixFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  prefix?: PrefixData | null;
  onSubmit: (data: PrefixFormData) => Promise<unknown>;
}

// ============================================================
// Component
// ============================================================

export function PrefixFormDialog({
  open,
  onOpenChange,
  prefix,
  onSubmit,
}: PrefixFormDialogProps) {
  const isEditing = !!prefix;

  // Reset key เพื่อ force re-render form เมื่อเปลี่ยน prefix
  const [prevPrefix, setPrevPrefix] = useState<PrefixData | null>(null);
  if (prefix !== prevPrefix) {
    setPrevPrefix(prefix ?? null);
  }

  const handleSubmit = async (formData: FormData) => {
    const data: PrefixFormData = {
      title: formData.get("title") as string,
    };
    await onSubmit(data);
  };

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title={isEditing ? "แก้ไขข้อมูล" : "เพิ่มข้อมูล"}
      description={
        isEditing ? "แก้ไขคำนำหน้าชื่อที่มีอยู่" : "เพิ่มคำนำหน้าชื่อใหม่"
      }
    >
      <FormContainer
        key={prefix?.id ?? "new"}
        onSubmit={handleSubmit}
        onSuccess={() => onOpenChange(false)}
        successMessage={isEditing ? "อัปเดตสำเร็จ" : "เพิ่มสำเร็จ"}
      >
        {({ isSubmitting, fieldErrors }) => (
          <>
            <FormInput
              name="title"
              label="คำนำหน้าชื่อ"
              placeholder="เช่น นาย, นาง, นางสาว"
              defaultValue={prefix?.title ?? ""}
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
