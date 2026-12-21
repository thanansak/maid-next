"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { FormDialog, FormDialogFooter } from "@/components/shared/form-dialog";
import { FormContainer } from "@/components/form/form-container";
import { FormInput } from "@/components/form/form-input";
import { Skeleton } from "@/components/ui/skeleton";
import type { BankData, BankFormData } from "@/types/bank";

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

interface BankFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  bank?: BankData | null;
  onSubmit: (data: BankFormData) => Promise<unknown>;
}

// ============================================================
// Component
// ============================================================

export function BankFormDialog({
  open,
  onOpenChange,
  bank,
  onSubmit,
}: BankFormDialogProps) {
  const isEditing = !!bank;
  const [logoDataUrl, setLogoDataUrl] = useState<string | null>(null);

  // Reset key เพื่อ force re-render form เมื่อเปลี่ยน bank
  const [prevBank, setPrevBank] = useState<BankData | null>(null);
  if (bank !== prevBank) {
    setPrevBank(bank ?? null);
  }

  useEffect(() => {
    if (open) {
      setLogoDataUrl(null);
    }
  }, [open, bank]);

  const handleSubmit = async (formData: FormData) => {
    const data: BankFormData = {
      title_th: formData.get("title_th") as string,
      title_en: formData.get("title_en") as string,
    };

    // Include logo if one was selected
    if (logoDataUrl) {
      data.logo = logoDataUrl;
    }

    await onSubmit(data);
  };

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title={isEditing ? "แก้ไขข้อมูล" : "เพิ่มข้อมูล"}
      description={isEditing ? "แก้ไขธนาคารที่มีอยู่" : "เพิ่มธนาคารใหม่"}
      size="md"
    >
      <FormContainer
        key={bank?.id ?? "new"}
        onSubmit={handleSubmit}
        onSuccess={() => onOpenChange(false)}
        successMessage={isEditing ? "อัปเดตสำเร็จ" : "เพิ่มสำเร็จ"}
      >
        {({ isSubmitting, fieldErrors }) => (
          <>
            {/* Logo Upload */}
            <FormAvatarUpload
              onAvatarChange={setLogoDataUrl}
              existingAvatarUrl={bank?.logo_url}
              label="โลโก้ธนาคาร"
            />

            <FormInput
              name="title_th"
              label="ชื่อธนาคาร (ภาษาไทย)"
              placeholder="เช่น ธนาคารกสิกรไทย"
              defaultValue={bank?.title_th ?? ""}
              required
              error={fieldErrors.title_th}
            />

            <FormInput
              name="title_en"
              label="ชื่อธนาคาร (ภาษาอังกฤษ)"
              placeholder="เช่น Kasikorn Bank"
              defaultValue={bank?.title_en ?? ""}
              required
              error={fieldErrors.title_en}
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
