"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { FormInput } from "@/components/form/form-input";
import { ContentCard } from "@/components/shared/content-card";
import { settingService } from "@/services/setting";
import { useSettings } from "@/contexts/settings-context";
import type { AllSettings, CompanySettings } from "@/types/setting";
import { toast } from "sonner";

interface CompanyFormProps {
  readonly settings: AllSettings;
}

export function CompanyForm({ settings }: CompanyFormProps) {
  const { refresh } = useSettings();

  const [formData, setFormData] = useState<CompanySettings>({
    company_name: settings.company_name ?? "",
    company_tax_id: settings.company_tax_id ?? "",
    company_address: settings.company_address ?? "",
    company_phone: settings.company_phone ?? "",
    company_hotline: settings.company_hotline ?? "",
    company_line: settings.company_line ?? "",
  });

  const [isSaving, setIsSaving] = useState(false);

  const handleChange = (field: keyof CompanySettings, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await settingService.update({ ...formData });
      await refresh();
      toast.success("บันทึกข้อมูลบริษัทสำเร็จ");
    } catch {
      toast.error("เกิดข้อผิดพลาดในการบันทึก");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <ContentCard
        title="ข้อมูลองค์กร"
        description="ข้อมูลที่แสดงบนเอกสารการเงินต่างๆ เช่น สลิปเงินเดือน"
      >
        <div className="mb-4">
          <FormInput
            name="company_name"
            label="ชื่อบริษัท"
            value={formData.company_name ?? ""}
            onChange={(e) => handleChange("company_name", e.target.value)}
            placeholder="บริษัท มีทติ้งเมด จำกัด (สำนักงานใหญ่)"
          />
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <FormInput
            name="company_tax_id"
            label="เลขประจำตัวผู้เสียภาษี (TaxID)"
            value={formData.company_tax_id ?? ""}
            onChange={(e) => handleChange("company_tax_id", e.target.value)}
            placeholder="0105565064057"
          />
          <FormInput
            name="company_line"
            label="LINE ID"
            value={formData.company_line ?? ""}
            onChange={(e) => handleChange("company_line", e.target.value)}
            placeholder="@company"
          />
        </div>
        <div className="mt-4">
          <FormInput
            name="company_address"
            label="ที่อยู่บริษัท"
            value={formData.company_address ?? ""}
            onChange={(e) => handleChange("company_address", e.target.value)}
            placeholder="15 ซอยกรุงเทพกรีฑา 25 แขวงทับช้าง เขตสะพานสูง กรุงเทพฯ 10250"
          />
        </div>
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <FormInput
            name="company_phone"
            label="เบอร์โทรศัพท์"
            value={formData.company_phone ?? ""}
            onChange={(e) => handleChange("company_phone", e.target.value)}
            placeholder="02-006-7817"
          />
          <FormInput
            name="company_hotline"
            label="Hotline"
            value={formData.company_hotline ?? ""}
            onChange={(e) => handleChange("company_hotline", e.target.value)}
            placeholder="064-694-1446"
          />
        </div>
      </ContentCard>

      <div className="flex justify-end">
        <Button onClick={handleSave} disabled={isSaving} size="lg">
          {isSaving ? "กำลังบันทึก..." : "บันทึกข้อมูล"}
        </Button>
      </div>
    </div>
  );
}
