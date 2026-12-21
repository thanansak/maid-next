"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { FormDialog, FormDialogFooter } from "@/components/shared/form-dialog";
import { FormContainer } from "@/components/form/form-container";
import { FormInput } from "@/components/form/form-input";
import { ComboboxSelect } from "@/components/shared/combobox-select";
import { AddressFields } from "@/components/shared/address-fields";
import { Skeleton } from "@/components/ui/skeleton";
import { useThaiAddress } from "@/hooks/use-thai-address";
import type { ComboboxOption } from "@/types/shared";
import type { CustomerPropertyData, CustomerPropertyFormData } from "@/types/customer-property";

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

interface CustomerPropertyFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  property?: CustomerPropertyData | null;
  customerOptions: ComboboxOption[];
  /** ซ่อน dropdown เลือกลูกค้า เมื่อรู้อยู่แล้วว่าเป็นลูกค้าคนไหน */
  hideCustomerSelect?: boolean;
  onSubmit: (data: CustomerPropertyFormData) => Promise<unknown>;
}

// ============================================================
// Helpers
// ============================================================

function buildAddressState(property?: CustomerPropertyData | null) {
  return {
    house_no:     property?.house_no     ?? "",
    village:      property?.village      ?? "",
    building:     property?.building     ?? "",
    alley:        property?.alley        ?? "",
    road:         property?.road         ?? "",
    sub_district: property?.sub_district ?? "",
    district:     property?.district     ?? "",
    province:     property?.province     ?? "",
    zip_code:     property?.zip_code     ?? "",
  };
}

// ============================================================
// Component
// ============================================================

export function CustomerPropertyFormDialog({
  open,
  onOpenChange,
  property,
  customerOptions,
  hideCustomerSelect = false,
  onSubmit,
}: CustomerPropertyFormDialogProps) {
  const isEditing = !!property;
  const [logoDataUrl, setLogoDataUrl] = useState<string | null>(null);

  // ── Customer ID ──────────────────────────────────────────────
  const defaultCustomerId =
    property?.customer_id ?? (customerOptions.length === 1 ? customerOptions[0].value : "");
  const [customerId, setCustomerId] = useState<string>(defaultCustomerId);

  // ── Address state (controlled, for Thai address auto-fill) ───
  const [address, setAddress] = useState(buildAddressState(property));

  const {
    subDistrictOptions,
    handleZipCodeChange: onZipCodeChange,
    handleSubDistrictSelect: onSubDistrictSelect,
  } = useThaiAddress();

  const handleAddressFieldChange = (field: string, value: string) => {
    setAddress((prev) => ({ ...prev, [field]: value }));
  };

  const handleZipCodeChange = (value: string) => {
    setAddress((prev) => onZipCodeChange(value, prev) as typeof prev);
  };

  const handleSubDistrictSelect = (value: string) => {
    setAddress((prev) => onSubDistrictSelect(value, prev.zip_code ?? "", prev) as typeof prev);
  };

  // ── Sync state when property changes ────────────────────────
  const [prevProperty, setPrevProperty] = useState<CustomerPropertyData | null>(null);
  if (property !== prevProperty) {
    setPrevProperty(property ?? null);
    setCustomerId(
      property?.customer_id ?? (customerOptions.length === 1 ? customerOptions[0].value : "")
    );
    setAddress(buildAddressState(property));
  }

  useEffect(() => {
    if (open) {
      setLogoDataUrl(null);
      if (!isEditing) {
        setAddress(buildAddressState(null));
      }
    }
  }, [open, isEditing, property]);

  // ── Submit ───────────────────────────────────────────────────
  const handleSubmit = async (formData: FormData) => {
    const data: CustomerPropertyFormData = {
      customer_id:  customerId,
      project_name: formData.get("project_name") as string,
      house_no:     address.house_no     || undefined,
      village:      address.village      || undefined,
      building:     address.building     || undefined,
      alley:        address.alley        || undefined,
      road:         address.road         || undefined,
      sub_district: address.sub_district || undefined,
      district:     address.district     || undefined,
      province:     address.province     || undefined,
      zip_code:     address.zip_code     || undefined,
      supervisor_wage: formData.get("supervisor_wage") as string || undefined,
      employee_wage:   formData.get("employee_wage") as string || undefined,
      headcount:       formData.get("headcount") as string || undefined,
    };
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
      description={isEditing ? "แก้ไขสถานที่ที่มีอยู่" : "เพิ่มสถานที่ใหม่"}
      size="lg"
    >
      <FormContainer
        key={property?.id ?? "new"}
        onSubmit={handleSubmit}
        onSuccess={() => onOpenChange(false)}
        successMessage={isEditing ? "อัปเดตสำเร็จ" : "เพิ่มสำเร็จ"}
      >
        {({ isSubmitting, fieldErrors }) => (
          <>
            {/* Logo Upload */}
            <FormAvatarUpload
              onAvatarChange={setLogoDataUrl}
              existingAvatarUrl={property?.logo_url}
              label="โลโก้ที่พัก"
            />

            {/* ชื่อโครงการ */}
            <FormInput
              name="project_name"
              label="ชื่อโครงการ"
              placeholder="กรอกชื่อโครงการ"
              defaultValue={property?.project_name ?? ""}
              error={fieldErrors.project_name}
            />

            {/* ลูกค้า — ซ่อนเมื่อ hideCustomerSelect=true */}
            {!hideCustomerSelect && (
              <ComboboxSelect
                label="ลูกค้า"
                options={customerOptions}
                value={customerId}
                onValueChange={setCustomerId}
                placeholder="— เลือกลูกค้า —"
                required
                error={fieldErrors.customer_id}
              />
            )}

            {/* ค่าเบิก + จำนวนคน (Work Assignment fields) */}
            <div className="grid grid-cols-2 gap-4">
              <FormInput
                name="supervisor_wage"
                label="ค่าเบิกรายวันหัวหน้า"
                type="number"
                placeholder="0"
                defaultValue={property?.supervisor_wage?.toString() ?? ""}
                error={fieldErrors.supervisor_wage}
              />
              <FormInput
                name="employee_wage"
                label="ค่าเบิกรายวันพนักงาน"
                type="number"
                placeholder="0"
                defaultValue={property?.employee_wage?.toString() ?? ""}
                error={fieldErrors.employee_wage}
              />
            </div>
            <FormInput
              name="headcount"
              label="จำนวนพนักงาน"
              type="number"
              placeholder="0"
              defaultValue={property?.headcount?.toString() ?? ""}
              error={fieldErrors.headcount}
            />

            {/* ที่อยู่ — ใช้ AddressFields กลาง พร้อม Auto-fill รหัสไปรษณีย์ */}
            <AddressFields
              namePrefix=""
              address={address}
              errors={fieldErrors}
              subDistrictOptions={subDistrictOptions}
              onFieldChange={handleAddressFieldChange}
              onZipCodeChange={handleZipCodeChange}
              onSubDistrictSelect={handleSubDistrictSelect}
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
