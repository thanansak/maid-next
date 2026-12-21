"use client";

import { FormDialog, FormDialogFooter } from "@/components/shared/form-dialog";
import { FormContainer } from "@/components/form/form-container";
import { FormInput } from "@/components/form/form-input";
import { FormSelect } from "@/components/form/form-select";
import type {
  IncomeExpenseCategoryData,
  IncomeExpenseCategoryFormData,
} from "@/types/income-expense-category";

// ============================================================
// Constants
// ============================================================

const TYPE_OPTIONS = [
  { value: "income", label: "รายรับ" },
  { value: "expense", label: "รายจ่าย" },
];

// ============================================================
// Types
// ============================================================

interface IncomeExpenseCategoryFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  category?: IncomeExpenseCategoryData | null;
  onSubmit: (data: IncomeExpenseCategoryFormData) => Promise<unknown>;
}

// ============================================================
// Component
// ============================================================

export function IncomeExpenseCategoryFormDialog({
  open,
  onOpenChange,
  category,
  onSubmit,
}: IncomeExpenseCategoryFormDialogProps) {
  const isEditing = !!category;

  const handleSubmit = async (formData: FormData) => {
    const data: IncomeExpenseCategoryFormData = {
      title: formData.get("title") as string,
      type: formData.get("type") as string,
    };
    await onSubmit(data);
  };

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title={isEditing ? "แก้ไขข้อมูล" : "เพิ่มข้อมูล"}
      description={
        isEditing
          ? "แก้ไขหมวดหมู่รายรับ-รายจ่ายที่มีอยู่"
          : "เพิ่มหมวดหมู่รายรับ-รายจ่ายใหม่"
      }
    >
      <FormContainer
        key={category?.id ?? "new"}
        onSubmit={handleSubmit}
        onSuccess={() => onOpenChange(false)}
        successMessage={isEditing ? "อัปเดตสำเร็จ" : "เพิ่มสำเร็จ"}
      >
        {({ isSubmitting, fieldErrors }) => (
          <>
            <FormInput
              name="title"
              label="ชื่อหมวดหมู่"
              placeholder="เช่น ค่าบริการ, ค่าอุปกรณ์"
              defaultValue={category?.title ?? ""}
              required
              error={fieldErrors.title}
            />

            <FormSelect
              name="type"
              label="ประเภท"
              options={TYPE_OPTIONS}
              defaultValue={category?.type ?? ""}
              required
              error={fieldErrors.type}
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
