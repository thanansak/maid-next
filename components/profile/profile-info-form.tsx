"use client";

import { FormContainer } from "@/components/form/form-container";
import { FormInput } from "@/components/form/form-input";
import { SubmitButton } from "@/components/form/submit-button";
import { useAuth } from "@/hooks/useAuth";
import { profileService } from "@/services/profile";
import type { ProfileFormData } from "@/services/profile";

// ============================================================
// Component
// ============================================================

export function ProfileInfoForm() {
  const { user, refreshUser } = useAuth();

  const handleSubmit = async (formData: FormData) => {
    const data: ProfileFormData = {
      name: formData.get("name") as string,
      username: formData.get("username") as string,
      email: formData.get("email") as string,
    };

    await profileService.update(data);
    await refreshUser();
  };

  return (
    <FormContainer
      key={user?.id}
      onSubmit={handleSubmit}
      successMessage="บันทึกข้อมูลสำเร็จ"
    >
      {({ isSubmitting, fieldErrors }) => (
        <>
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

          <div className="flex justify-end">
            <SubmitButton isSubmitting={isSubmitting} />
          </div>
        </>
      )}
    </FormContainer>
  );
}
