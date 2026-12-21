"use client";

import { useRef } from "react";
import {
  FormContainer,
  ValidationError,
} from "@/components/form/form-container";
import { FormInput } from "@/components/form/form-input";
import { SubmitButton } from "@/components/form/submit-button";
import { profileService } from "@/services/profile";
import type { ChangePasswordData } from "@/services/profile";

// ============================================================
// Component
// ============================================================

export function ChangePasswordForm() {
  const formRef = useRef<HTMLFormElement>(null);

  const handleSubmit = async (formData: FormData) => {
    const newPassword = formData.get("new_password") as string;
    const confirmation = formData.get("new_password_confirmation") as string;

    // Client-side: password confirmation must match
    if (newPassword !== confirmation) {
      throw new ValidationError({
        new_password_confirmation: "รหัสผ่านใหม่ไม่ตรงกัน",
      });
    }

    const data: ChangePasswordData = {
      current_password: formData.get("current_password") as string,
      new_password: newPassword,
      new_password_confirmation: confirmation,
    };

    await profileService.changePassword(data);
  };

  const handleSuccess = () => {
    // Clear form after successful password change
    formRef.current?.reset();
  };

  return (
    <FormContainer
      onSubmit={handleSubmit}
      onSuccess={handleSuccess}
      successMessage="เปลี่ยนรหัสผ่านสำเร็จ"
      formRef={formRef}
    >
      {({ isSubmitting, fieldErrors }) => (
        <>
          <FormInput
            name="current_password"
            label="รหัสผ่านเดิม"
            type="password"
            placeholder="••••••••"
            required
            error={fieldErrors.current_password}
          />

          <div className="grid grid-cols-2 gap-4">
            <FormInput
              name="new_password"
              label="รหัสผ่านใหม่"
              type="password"
              placeholder="••••••••"
              required
              error={fieldErrors.new_password}
            />

            <FormInput
              name="new_password_confirmation"
              label="ยืนยันรหัสผ่านใหม่"
              type="password"
              placeholder="••••••••"
              required
              error={fieldErrors.new_password_confirmation}
            />
          </div>

          <div className="flex justify-end">
            <SubmitButton
              isSubmitting={isSubmitting}
              label="เปลี่ยนรหัสผ่าน"
              submittingLabel="กำลังเปลี่ยน..."
            />
          </div>
        </>
      )}
    </FormContainer>
  );
}
