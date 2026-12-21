"use client";

import { FormDialog, FormDialogFooter } from "@/components/shared/form-dialog";
import { FormContainer } from "@/components/form/form-container";
import { FormInput } from "@/components/form/form-input";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { useEffect, useState } from "react";
import type {
  Permission,
  PermissionBatchFormData,
  PermissionFormData,
} from "@/types/permission";

// ============================================================
// Types
// ============================================================

interface PermissionFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  permission?: Permission | null;
  onSubmit: (data: PermissionFormData) => Promise<unknown>;
  onBatchSubmit: (data: PermissionBatchFormData) => Promise<unknown>;
}

// ============================================================
// Constants
// ============================================================

const ACTION_OPTIONS = [
  { value: "view", label: "view — ดูข้อมูล" },
  { value: "create", label: "create — เพิ่มข้อมูล" },
  { value: "edit", label: "edit — แก้ไขข้อมูล" },
  { value: "delete", label: "delete — ลบข้อมูล" },
] as const;

// ============================================================
// Component
// ============================================================

export function PermissionFormDialog({
  open,
  onOpenChange,
  permission,
  onSubmit,
  onBatchSubmit,
}: PermissionFormDialogProps) {
  const isEditing = !!permission;

  // Reset key เพื่อ force re-render form เมื่อเปลี่ยน permission
  const [prevPermission, setPrevPermission] = useState<Permission | null>(null);
  if (permission !== prevPermission) {
    setPrevPermission(permission ?? null);
  }

  // Batch mode state — reset when modal opens
  const [selectedActions, setSelectedActions] = useState<string[]>([
    "view",
    "create",
    "edit",
    "delete",
  ]);

  useEffect(() => {
    if (open && !isEditing) {
      setSelectedActions(["view", "create", "edit", "delete"]);
    }
  }, [open, isEditing]);

  const toggleAction = (action: string) => {
    setSelectedActions((prev) =>
      prev.includes(action)
        ? prev.filter((a) => a !== action)
        : [...prev, action],
    );
  };

  // ── Edit mode submit ──
  const handleEditSubmit = async (formData: FormData) => {
    const data: PermissionFormData = {
      name: formData.get("name") as string,
      description: formData.get("description") as string,
      group: formData.get("group") as string,
      group_label: formData.get("group_label") as string,
    };
    await onSubmit(data);
  };

  // ── Batch mode submit ──
  const handleBatchSubmit = async (formData: FormData) => {
    if (selectedActions.length === 0) return;
    const data: PermissionBatchFormData = {
      group: formData.get("group") as string,
      group_label: formData.get("group_label") as string,
      actions: selectedActions,
    };
    await onBatchSubmit(data);
  };

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title={isEditing ? "แก้ไข Permission" : "เพิ่ม Permission"}
      description={
        isEditing
          ? "แก้ไขข้อมูล Permission ที่มีอยู่"
          : "สร้าง Permission กลุ่มใหม่ เลือก actions ที่ต้องการ"
      }
    >
      <FormContainer
        key={isEditing ? permission?.id : "batch"}
        onSubmit={isEditing ? handleEditSubmit : handleBatchSubmit}
        onSuccess={() => onOpenChange(false)}
        successMessage={isEditing ? "อัปเดตสำเร็จ" : "เพิ่มสำเร็จ"}
      >
        {({ isSubmitting, fieldErrors }) => (
          <>
            {isEditing ? (
              /* ── Edit Mode: single permission ── */
              <>
                <FormInput
                  name="name"
                  label="ชื่อ Permission"
                  placeholder="เช่น users.create"
                  defaultValue={permission?.name ?? ""}
                  required
                  error={fieldErrors.name}
                />

                <FormInput
                  name="description"
                  label="คำอธิบาย"
                  placeholder="เช่น เพิ่มผู้ใช้งาน"
                  defaultValue={permission?.description ?? ""}
                  error={fieldErrors.description}
                />

                <div className="grid grid-cols-2 gap-4">
                  <FormInput
                    name="group"
                    label="Group Key"
                    placeholder="เช่น users"
                    defaultValue={permission?.group ?? ""}
                    error={fieldErrors.group}
                  />

                  <FormInput
                    name="group_label"
                    label="Group Label"
                    placeholder="เช่น จัดการผู้ใช้งาน"
                    defaultValue={permission?.group_label ?? ""}
                    error={fieldErrors.group_label}
                  />
                </div>
              </>
            ) : (
              /* ── Batch Mode: create multiple permissions ── */
              <>
                <div className="grid grid-cols-2 gap-4">
                  <FormInput
                    name="group"
                    label="Group Key"
                    placeholder="เช่น prefixes"
                    required
                    error={fieldErrors.group}
                  />

                  <FormInput
                    name="group_label"
                    label="Group Label"
                    placeholder="เช่น จัดการคำนำหน้าชื่อ"
                    required
                    error={fieldErrors.group_label}
                  />
                </div>

                <div className="space-y-3">
                  <Label>สร้าง Permissions</Label>
                  <div className="grid grid-cols-2 gap-3">
                    {ACTION_OPTIONS.map((action) => (
                      <label
                        key={action.value}
                        className="flex items-center gap-2 rounded-lg border px-3 py-2.5 cursor-pointer hover:bg-muted/50 transition-colors has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-primary/5"
                      >
                        <Checkbox
                          checked={selectedActions.includes(action.value)}
                          onCheckedChange={() => toggleAction(action.value)}
                        />
                        <span className="text-sm">{action.label}</span>
                      </label>
                    ))}
                  </div>
                  {selectedActions.length === 0 && (
                    <p className="text-sm text-destructive">
                      กรุณาเลือกอย่างน้อย 1 action
                    </p>
                  )}
                </div>
              </>
            )}

            <FormDialogFooter
              isSubmitting={isSubmitting}
              disabled={!isEditing && selectedActions.length === 0}
              onCancel={() => onOpenChange(false)}
            />
          </>
        )}
      </FormContainer>
    </FormDialog>
  );
}
