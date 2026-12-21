"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { FormInput } from "@/components/form/form-input";
import { ContentCard } from "@/components/shared/content-card";
import { customerService } from "@/services/customer";
import { parseFieldErrors } from "@/lib/parse-field-errors";
import { toast } from "sonner";
import type { CustomerData, CustomerFormData } from "@/types/customer";

// ============================================================
// Types
// ============================================================

interface CustomerFormProps {
  customer?: CustomerData | null;
}

// ============================================================
// Component
// ============================================================

export function CustomerForm({ customer }: CustomerFormProps) {
  const router = useRouter();
  const isEditing = !!customer;

  const [formData, setFormData] = useState<CustomerFormData>({
    first_name:   customer?.first_name   ?? "",
    last_name:    customer?.last_name    ?? "",
    nickname:     customer?.nickname     ?? "",
    phone_number: customer?.phone_number ?? "",
    line_id:      customer?.line_id      ?? "",
  });

  const [errors, setErrors] = useState<Partial<Record<string, string>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (field: keyof CustomerFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrors({});
    try {
      if (isEditing && customer) {
        await customerService.update(customer.id, formData);
        toast.success("แก้ไขข้อมูลลูกค้าสำเร็จ");
      } else {
        await customerService.create(formData);
        toast.success("เพิ่มลูกค้าสำเร็จ");
      }
      router.push("/customers");
      router.refresh();
    } catch (err: unknown) {
      setErrors(parseFieldErrors(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* ══════════════════════════════════════════════════════
          ข้อมูลลูกค้า
          ══════════════════════════════════════════════════════ */}
      <ContentCard title="ข้อมูลลูกค้า">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <FormInput
            name="first_name"
            label="ชื่อ"
            placeholder="กรอกชื่อ"
            value={formData.first_name}
            onChange={(e) => handleChange("first_name", e.target.value)}
            required
            error={errors.first_name}
          />
          <FormInput
            name="last_name"
            label="นามสกุล"
            placeholder="กรอกนามสกุล"
            value={formData.last_name}
            onChange={(e) => handleChange("last_name", e.target.value)}
            required
            error={errors.last_name}
          />
          <FormInput
            name="nickname"
            label="ชื่อเล่น"
            placeholder="กรอกชื่อเล่น (ไม่บังคับ)"
            value={formData.nickname ?? ""}
            onChange={(e) => handleChange("nickname", e.target.value)}
            error={errors.nickname}
          />
        </div>
      </ContentCard>

      {/* ══════════════════════════════════════════════════════
          ข้อมูลติดต่อ
          ══════════════════════════════════════════════════════ */}
      <ContentCard title="ข้อมูลติดต่อ">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormInput
            name="phone_number"
            label="เบอร์โทรศัพท์"
            placeholder="0812345678"
            value={formData.phone_number}
            onChange={(e) => handleChange("phone_number", e.target.value)}
            required
            error={errors.phone_number}
          />
          <FormInput
            name="line_id"
            label="Line ID"
            placeholder="กรอก Line ID"
            value={formData.line_id ?? ""}
            onChange={(e) => handleChange("line_id", e.target.value)}
            error={errors.line_id}
          />
        </div>
      </ContentCard>

      {/* ─── Actions ─── */}
      <div className="flex items-center justify-end gap-3">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push("/customers")}
          disabled={isSubmitting}
        >
          ยกเลิก
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "กำลังบันทึก..." : "บันทึก"}
        </Button>
      </div>
    </form>
  );
}
