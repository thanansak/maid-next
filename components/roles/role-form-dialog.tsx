"use client";

import { useEffect, useState } from "react";
import { FormDialog, FormDialogFooter } from "@/components/shared/form-dialog";
import { FormContainer } from "@/components/form/form-container";
import { FormInput } from "@/components/form/form-input";
import { PermissionPicker } from "@/components/shared/permission-picker";
import { permissionService } from "@/services/permission";
import type { Permission } from "@/types/permission";
import type { Role, RoleFormData } from "@/types/role";

// ============================================================
// Types
// ============================================================

interface RoleFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  role: Role | null;
  onSubmit: (data: RoleFormData) => Promise<unknown>;
}

// ============================================================
// Component
// ============================================================

export function RoleFormDialog({
  open,
  onOpenChange,
  role,
  onSubmit,
}: RoleFormDialogProps) {
  const isEditing = !!role;
  const [allPermissions, setAllPermissions] = useState<Permission[]>([]);
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);

  useEffect(() => {
    if (open) {
      permissionService.getAll().then(({ data }) => setAllPermissions(data));
      setSelectedPermissions(role?.permissions ?? []);
    }
  }, [open, role]);

  const handleSubmit = async (formData: FormData) => {
    await onSubmit({
      name: formData.get("name") as string,
      description: formData.get("description") as string,
      permissions: selectedPermissions,
    });
  };

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title={isEditing ? "แก้ไขข้อมูล" : "เพิ่มข้อมูล"}
      description={isEditing ? "แก้ไขข้อมูลบทบาทที่มีอยู่" : "สร้างบทบาทใหม่"}
      size="xl"
    >
      <FormContainer
        onSubmit={handleSubmit}
        onSuccess={() => onOpenChange(false)}
        successMessage={isEditing ? "บันทึกสำเร็จ" : "เพิ่มสำเร็จ"}
      >
        {({ isSubmitting, fieldErrors }) => (
          <>
            <FormInput
              name="name"
              label="ชื่อบทบาท"
              defaultValue={role?.name ?? ""}
              required
              placeholder="เช่น admin, editor"
              error={fieldErrors.name}
            />
            <FormInput
              name="description"
              label="คำอธิบาย"
              defaultValue={role?.description ?? ""}
              placeholder="เช่น ผู้ดูแลระบบ"
              error={fieldErrors.description}
            />

            <PermissionPicker
              permissions={allPermissions}
              selectedPermissions={selectedPermissions}
              onSelectionChange={setSelectedPermissions}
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
