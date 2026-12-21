"use client";

import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { FormDialog, FormDialogFooter } from "@/components/shared/form-dialog";
import {
  FormContainer,
  ValidationError,
} from "@/components/form/form-container";
import { FormInput } from "@/components/form/form-input";
import {
  ComboboxSelect,
  type ComboboxOption,
} from "@/components/shared/combobox-select";
import { roleService } from "@/services/role";
import type { UserData, UserFormData } from "@/types/user";
import type { Role } from "@/types/role";
import { Skeleton } from "@/components/ui/skeleton";

const FormAvatarUpload = dynamic(
  () =>
    import("@/components/form/form-avatar-upload").then(
      (mod) => mod.FormAvatarUpload
    ),
  {
    ssr: false,
    loading: () => <Skeleton className="h-[120px] w-[120px] rounded-full mx-auto" />,
  }
);

// ============================================================
// Types
// ============================================================

interface UserFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: UserData | null;
  onSubmit: (data: UserFormData) => Promise<unknown>;
}

// ============================================================
// Component
// ============================================================

export function UserFormDialog({
  open,
  onOpenChange,
  user,
  onSubmit,
}: UserFormDialogProps) {
  const isEditing = !!user;
  const [roles, setRoles] = useState<Role[]>([]);
  const [selectedRole, setSelectedRole] = useState("");
  const [avatarDataUrl, setAvatarDataUrl] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      roleService.getAll().then(({ data }) => setRoles(data));
      setSelectedRole(user?.role ?? "");
      setAvatarDataUrl(null);
    }
  }, [open, user]);

  const roleOptions: ComboboxOption[] = useMemo(
    () =>
      roles.map((role) => ({
        label: role.name,
        value: role.name,
        description: role.description ?? undefined,
      })),
    [roles],
  );

  const handleSubmit = async (formData: FormData) => {
    // Client-side: require role
    if (!selectedRole) {
      throw new ValidationError({ role: "กรุณาเลือกบทบาท" });
    }

    const data: UserFormData = {
      name: formData.get("name") as string,
      username: formData.get("username") as string,
      email: formData.get("email") as string,
      role: selectedRole,
    };

    const password = formData.get("password") as string;
    if (password) {
      data.password = password;
    }

    // Include avatar if one was selected
    if (avatarDataUrl) {
      data.avatar = avatarDataUrl;
    }

    await onSubmit(data);
  };

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title={isEditing ? "แก้ไขข้อมูล" : "เพิ่มข้อมูล"}
      description={
        isEditing ? "แก้ไขข้อมูลผู้ใช้งานที่มีอยู่" : "สร้างผู้ใช้งานใหม่"
      }
      size="md"
    >
      <FormContainer
        key={user?.id ?? "new"}
        onSubmit={handleSubmit}
        onSuccess={() => onOpenChange(false)}
        successMessage={isEditing ? "บันทึกสำเร็จ" : "เพิ่มสำเร็จ"}
      >
        {({ isSubmitting, fieldErrors }) => (
          <>
            {/* Avatar */}
            <FormAvatarUpload
              onAvatarChange={setAvatarDataUrl}
              existingAvatarUrl={user?.avatar_url}
            />

            <FormInput
              name="name"
              label="ชื่อ-สกุล"
              placeholder="เช่น สมชาย มีสุข"
              defaultValue={user?.name ?? ""}
              required
              error={fieldErrors.name}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormInput
                name="username"
                label="Username"
                placeholder="เช่น somchai"
                defaultValue={user?.username ?? ""}
                required
                error={fieldErrors.username}
              />

              <FormInput
                name="email"
                label="Email"
                placeholder="เช่น somchai@example.com"
                defaultValue={user?.email ?? ""}
                required
                error={fieldErrors.email}
              />
            </div>

            <FormInput
              name="password"
              label={
                isEditing
                  ? "รหัสผ่าน (เว้นว่างถ้าไม่ต้องการเปลี่ยน)"
                  : "รหัสผ่าน"
              }
              type="password"
              placeholder="••••••••"
              required={!isEditing}
              error={fieldErrors.password}
            />

            {/* Role combobox — required */}
            <ComboboxSelect
              label="บทบาท"
              options={roleOptions}
              value={selectedRole}
              onValueChange={setSelectedRole}
              placeholder="— เลือกบทบาท —"
              emptyText="ไม่พบบทบาท"
              required
              error={fieldErrors.role}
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

