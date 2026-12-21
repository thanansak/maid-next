"use client";

import { FormDialog, FormDialogFooter } from "@/components/shared/form-dialog";
import { FormContainer } from "@/components/form/form-container";
import { FormInput } from "@/components/form/form-input";
import type { CustomerData, CustomerFormData } from "@/types/customer";

// ============================================================
// Types
// ============================================================

interface CustomerFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  customer?: CustomerData | null;
  onSubmit: (data: CustomerFormData) => Promise<unknown>;
}

// ============================================================
// Component
// ============================================================

export function CustomerFormDialog({
  open,
  onOpenChange,
  customer,
  onSubmit,
}: CustomerFormDialogProps) {
  const isEditing = !!customer;

  const handleSubmit = async (formData: FormData) => {
    const data: CustomerFormData = {
      first_name:   formData.get("first_name") as string,
      last_name:    formData.get("last_name") as string,
      nickname:     formData.get("nickname") as string,
      phone_number: formData.get("phone_number") as string,
      line_id:      formData.get("line_id") as string,
    };
    await onSubmit(data);
  };

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title={isEditing ? "แก้ไขข้อมูล" : "เพิ่มข้อมูล"}
      description={isEditing ? "แก้ไขข้อมูลลูกค้าที่มีอยู่" : "เพิ่มลูกค้าใหม่"}
    >
      <FormContainer
        key={customer?.id ?? "new"}
        onSubmit={handleSubmit}
        onSuccess={() => onOpenChange(false)}
        successMessage={isEditing ? "อัปเดตสำเร็จ" : "เพิ่มสำเร็จ"}
      >
        {({ isSubmitting, fieldErrors }) => (
          <>
            <div className="grid grid-cols-2 gap-4">
              <FormInput
                name="first_name"
                label="ชื่อ"
                placeholder="ชื่อ"
                defaultValue={customer?.first_name ?? ""}
                required
                error={fieldErrors.first_name}
              />
              <FormInput
                name="last_name"
                label="นามสกุล"
                placeholder="นามสกุล"
                defaultValue={customer?.last_name ?? ""}
                required
                error={fieldErrors.last_name}
              />
            </div>

            <FormInput
              name="nickname"
              label="ชื่อเล่น"
              placeholder="ชื่อเล่น (ไม่บังคับ)"
              defaultValue={customer?.nickname ?? ""}
              error={fieldErrors.nickname}
            />

            <FormInput
              name="phone_number"
              label="เบอร์โทรศัพท์"
              placeholder="0XX-XXX-XXXX"
              defaultValue={customer?.phone_number ?? ""}
              required
              error={fieldErrors.phone_number}
            />

            <FormInput
              name="line_id"
              label="Line ID"
              placeholder="Line ID (ไม่บังคับ)"
              defaultValue={customer?.line_id ?? ""}
              error={fieldErrors.line_id}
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
