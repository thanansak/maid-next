"use client";

import { FormDialog, FormDialogFooter } from "@/components/shared/form-dialog";
import { FormContainer } from "@/components/form/form-container";
import { FormInput } from "@/components/form/form-input";
import { FormSelect } from "@/components/form/form-select";
import type {
  SocialSecurityContributionData,
  SocialSecurityContributionFormData,
} from "@/types/social-security-contribution";

// ============================================================
// Types
// ============================================================

interface SocialSecurityContributionFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  item?: SocialSecurityContributionData | null;
  onSubmit: (data: SocialSecurityContributionFormData) => Promise<unknown>;
}

const TYPE_OPTIONS = [
  { value: "1", label: "เปอร์เซ็นต์ (%)" },
  { value: "0", label: "ค่าเงินแบบกำหนดเอง (บาท)" },
];

// ============================================================
// Component
// ============================================================

export function SocialSecurityContributionFormDialog({
  open,
  onOpenChange,
  item,
  onSubmit,
}: SocialSecurityContributionFormDialogProps) {
  const isEditing = !!item;

  const handleSubmit = async (formData: FormData) => {
    const type = formData.get("type") as string;
    const data: SocialSecurityContributionFormData = {
      id: item?.id,
      salary_start: formData.get("salary_start") as string,
      salary_end: formData.get("salary_end") as string,
      type,
      percentage: type === "1" ? (formData.get("percentage") as string) : "",
      fixed_amount: type === "0" ? (formData.get("fixed_amount") as string) : "",
    };
    await onSubmit(data);
  };

  // Default type for new items is "1" (percentage)
  const defaultType = item ? (item.type ? "1" : "0") : "1";

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title={isEditing ? "แก้ไขข้อมูล" : "เพิ่มข้อมูล"}
      description={
        isEditing
          ? "แก้ไขขั้นเงินประกันสังคม"
          : "เพิ่มขั้นเงินประกันสังคมใหม่"
      }
    >
      <FormContainer
        key={item?.id ?? "new"}
        onSubmit={handleSubmit}
        onSuccess={() => onOpenChange(false)}
        successMessage={isEditing ? "อัปเดตสำเร็จ" : "เพิ่มสำเร็จ"}
      >
        {({ isSubmitting, fieldErrors }) => (
          <>
            <div className="grid grid-cols-2 gap-4">
              <FormInput
                name="salary_start"
                label="เงินเดือนเริ่มต้น (บาท)"
                type="number"
                placeholder="เช่น 0"
                defaultValue={item?.salary_start?.toString() ?? ""}
                required
                error={fieldErrors.salary_start}
              />
              <FormInput
                name="salary_end"
                label="เงินเดือนสิ้นสุด (บาท)"
                type="number"
                placeholder="เช่น 15,000"
                defaultValue={item?.salary_end?.toString() ?? ""}
                required
                error={fieldErrors.salary_end}
              />
            </div>

            <FormSelect
              name="type"
              label="ประเภทการคำนวณ"
              options={TYPE_OPTIONS}
              defaultValue={defaultType}
              required
              error={fieldErrors.type}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormInput
                name="percentage"
                label="เปอร์เซ็นต์ (%)"
                type="number"
                placeholder="เช่น 5"
                defaultValue={item?.percentage?.toString() ?? ""}
                error={fieldErrors.percentage}
              />
              <FormInput
                name="fixed_amount"
                label="ค่าเงินแบบกำหนดเอง (บาท)"
                type="number"
                placeholder="เช่น 750"
                defaultValue={item?.fixed_amount?.toString() ?? ""}
                error={fieldErrors.fixed_amount}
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
