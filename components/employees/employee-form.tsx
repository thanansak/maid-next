"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { FormInput } from "@/components/form/form-input";
import { FormSwitch } from "@/components/form/form-switch";
import { FormAvatarUpload } from "@/components/form/form-avatar-upload";
import { FormFileUpload } from "@/components/form/form-file-upload";
import { ComboboxSelect } from "@/components/shared/combobox-select";
import { ContentCard } from "@/components/shared/content-card";
import { DatePicker } from "@/components/shared/date-picker";
import { AddressFields } from "@/components/shared/address-fields";
import { useThaiAddress } from "@/hooks/use-thai-address";
import { employeeService } from "@/services/employee";
import { fileToBase64 } from "@/lib/file";
import { parseFieldErrors } from "@/lib/parse-field-errors";
import type {
  EmployeeData,
  EmployeeFormData,
  EmployeeAddressFormData,
  EmployeeBankAccountFormData,
} from "@/types/employee";
import type { EmployeeFormOptions } from "@/types/employee-options";

// ============================================================
// Types
// ============================================================

interface EmployeeFormProps {
  employee?: EmployeeData | null;
  options: EmployeeFormOptions;
}

// ============================================================
// Constants
// ============================================================

const emptyBankAccount = (): EmployeeBankAccountFormData => ({
  account_number: "",
  account_name: "",
  bank_id: null,
});

// ============================================================
// Helpers
// ============================================================

function buildInitialFormData(employee?: EmployeeData | null): EmployeeFormData {
  const addr = employee?.addresses?.[0];
  const banks: EmployeeBankAccountFormData[] =
    employee?.bank_accounts?.map((b) => ({
      id: b.id,
      account_number: b.account_number ?? "",
      account_name: b.account_name ?? "",
      bank_id: b.bank_id ?? null,
    })) ?? [emptyBankAccount()];

  return {
    first_name: employee?.first_name ?? "",
    last_name: employee?.last_name ?? "",
    nickname: employee?.nickname ?? "",
    phone_number: employee?.phone_number ?? "",
    line_id: employee?.line_id ?? "",
    citizen_id: employee?.citizen_id ?? "",
    emergency_contact_name: employee?.emergency_contact_name ?? "",
    emergency_phone_number: employee?.emergency_phone_number ?? "",
    emergency_contact_relationship: employee?.emergency_contact_relationship ?? "",
    type: employee?.type ?? "permanent",
    birthday: employee?.birthday ?? "",
    social_security_fund: employee?.social_security_fund ?? true,
    position_id: employee?.position_id ?? null,
    education_level_id: employee?.education_level_id ?? null,
    gender_id: employee?.gender_id ?? null,
    prefix_id: employee?.prefix_id ?? null,
    address: {
      house_no: addr?.house_no ?? "",
      village: addr?.village ?? "",
      building: addr?.building ?? "",
      alley: addr?.alley ?? "",
      road: addr?.road ?? "",
      sub_district: addr?.sub_district ?? "",
      district: addr?.district ?? "",
      province: addr?.province ?? "",
      zip_code: addr?.zip_code ?? "",
    },
    bank_accounts: banks,
    avatar: null,
  };
}



// ============================================================
// Component
// ============================================================

export function EmployeeForm({ employee, options }: EmployeeFormProps) {
  const router = useRouter();
  const isEditing = !!employee;

  const [formData, setFormData] = useState<EmployeeFormData>(() =>
    buildInitialFormData(employee),
  );
  const [errors, setErrors] = useState<Partial<Record<string, string>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [documentFiles, setDocumentFiles] = useState<File[]>([]);
  const [deletedDocumentIds, setDeletedDocumentIds] = useState<number[]>([]);

  // ── Thai address auto-fill ──

  const {
    subDistrictOptions,
    handleZipCodeChange: lookupZipCode,
    handleSubDistrictSelect: lookupSubDistrict,
  } = useThaiAddress();

  // ── Field change handlers ──

  const handleChange = (field: keyof EmployeeFormData, value: unknown) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleAddressChange = (field: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      address: { ...prev.address, [field]: value },
    }));
    const key = `address.${field}`;
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const handleZipCodeChange = (value: string) => {
    const updated = lookupZipCode(value, formData.address ?? {});
    setFormData((prev) => ({ ...prev, address: updated }));
    if (errors["address.zip_code"])
      setErrors((prev) => ({ ...prev, "address.zip_code": undefined }));
  };

  const handleSubDistrictSelect = (subDistrict: string) => {
    const updated = lookupSubDistrict(
      subDistrict,
      formData.address?.zip_code ?? "",
      formData.address ?? {},
    );
    setFormData((prev) => ({ ...prev, address: updated }));
  };

  const handleBankChange = (
    index: number,
    field: keyof EmployeeBankAccountFormData,
    value: unknown,
  ) => {
    setFormData((prev) => {
      const updated = [...(prev.bank_accounts ?? [])];
      updated[index] = { ...updated[index], [field]: value };
      return { ...prev, bank_accounts: updated };
    });
    const key = `bank_accounts.${index}.${field}`;
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  // ── Bank account add/remove ──

  const addBankAccount = () => {
    setFormData((prev) => ({
      ...prev,
      bank_accounts: [...(prev.bank_accounts ?? []), emptyBankAccount()],
    }));
  };

  const removeBankAccount = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      bank_accounts: (prev.bank_accounts ?? []).filter((_, i) => i !== index),
    }));
  };

  // ── Submit ──

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrors({});

    try {
      const documents = await Promise.all(
        documentFiles.map(async (file) => ({
          data: await fileToBase64(file),
          file_name: file.name,
        })),
      );

      const payload: EmployeeFormData = {
        ...formData,
        ...(documents.length > 0 ? { documents } : {}),
        ...(deletedDocumentIds.length > 0 ? { delete_document_ids: deletedDocumentIds } : {}),
      };

      if (isEditing && employee) {
        await employeeService.update(employee.id, payload);
        toast.success("แก้ไขข้อมูลพนักงานสำเร็จ");
      } else {
        await employeeService.create(payload);
        toast.success("เพิ่มพนักงานสำเร็จ");
      }
      router.push("/employees");
      router.refresh();
    } catch (err: unknown) {
      setErrors(parseFieldErrors(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* ═══════════════════════════════════════════════════════
          ข้อมูลพนักงาน — Avatar + ข้อมูลส่วนตัว
          ═══════════════════════════════════════════════════════ */}
      <ContentCard title="ข้อมูลพนักงาน">
        <div className="flex flex-col lg:flex-row gap-6">
          <div className="flex-shrink-0 flex flex-col items-center justify-center lg:border-r lg:pr-6 lg:border-border">
            <FormAvatarUpload
              label="รูปพนักงาน"
              existingAvatarUrl={employee?.avatar_url}
              onAvatarChange={(dataUrl) => handleChange("avatar", dataUrl)}
            />
          </div>

          <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <ComboboxSelect
              label="คำนำหน้า"
              options={options.prefixes}
              value={formData.prefix_id ?? ""}
              onValueChange={(v) => handleChange("prefix_id", v || null)}
              placeholder="— เลือก —"
            />
            <FormInput
              name="first_name"
              label="ชื่อ"
              placeholder="กรอกชื่อ"
              value={formData.first_name}
              onChange={(e) => handleChange("first_name", e.target.value)}
              required
              maxLength={60}
              error={errors.first_name}
            />
            <FormInput
              name="last_name"
              label="นามสกุล"
              placeholder="กรอกนามสกุล"
              value={formData.last_name}
              onChange={(e) => handleChange("last_name", e.target.value)}
              required
              maxLength={60}
              error={errors.last_name}
            />
            <FormInput
              name="nickname"
              label="ชื่อเล่น"
              placeholder="กรอกชื่อเล่น"
              value={formData.nickname ?? ""}
              onChange={(e) => handleChange("nickname", e.target.value)}
              maxLength={60}
              error={errors.nickname}
            />
            <ComboboxSelect
              label="เพศ"
              options={options.genders}
              value={formData.gender_id ?? ""}
              onValueChange={(v) => handleChange("gender_id", v || null)}
              placeholder="— เลือกเพศ —"
            />
            <DatePicker
              label="วันเกิด"
              value={formData.birthday}
              onChange={(v) => handleChange("birthday", v)}
              fromYear={new Date().getFullYear() - 80}
            />
          </div>
        </div>
      </ContentCard>

      {/* ═══════════════════════════════════════════════════════
          ข้อมูลติดต่อ + ข้อมูลการทำงาน
          ═══════════════════════════════════════════════════════ */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <ContentCard title="ข้อมูลติดต่อ">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormInput
              name="phone_number"
              label="เบอร์โทรศัพท์"
              placeholder="0812345678"
              value={formData.phone_number}
              onChange={(e) => handleChange("phone_number", e.target.value)}
              required
              maxLength={20}
              error={errors.phone_number}
            />
            <FormInput
              name="line_id"
              label="Line ID"
              placeholder="กรอก Line ID"
              value={formData.line_id ?? ""}
              onChange={(e) => handleChange("line_id", e.target.value || null)}
              maxLength={20}
              error={errors.line_id}
            />
            <div className="sm:col-span-2">
              <FormInput
                name="citizen_id"
                label="เลขบัตรประชาชน"
                placeholder="กรอกเลข 13 หลัก"
                maxLength={13}
                value={formData.citizen_id}
                onChange={(e) => handleChange("citizen_id", e.target.value)}
                required
                error={errors.citizen_id}
              />
            </div>
          </div>
        </ContentCard>

        <ContentCard title="ข้อมูลการทำงาน">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <ComboboxSelect
              label="ประเภทพนักงาน"
              options={options.employeeTypes}
              value={formData.type}
              onValueChange={(v) => handleChange("type", v)}
              placeholder="— เลือกประเภท —"
              required
              error={errors.type}
            />
            <ComboboxSelect
              label="ตำแหน่ง"
              options={options.positions}
              value={formData.position_id ?? ""}
              onValueChange={(v) => handleChange("position_id", v || null)}
              placeholder="— เลือกตำแหน่ง —"
            />
            <ComboboxSelect
              label="ระดับการศึกษา"
              options={options.educationLevels}
              value={formData.education_level_id ?? ""}
              onValueChange={(v) => handleChange("education_level_id", v || null)}
              placeholder="— เลือกระดับการศึกษา —"
            />
            <div className="flex items-center">
              <FormSwitch
                name="social_security_fund"
                label="จ่ายประกันสังคม"
                checked={formData.social_security_fund}
                onCheckedChange={(v) => handleChange("social_security_fund", v)}
              />
            </div>
          </div>
        </ContentCard>
      </div>

      {/* ═══════════════════════════════════════════════════════
          ที่อยู่ (reusable component + Thai address auto-fill)
          ═══════════════════════════════════════════════════════ */}
      <AddressFields
        address={formData.address ?? {}}
        errors={errors}
        subDistrictOptions={subDistrictOptions}
        onFieldChange={handleAddressChange}
        onZipCodeChange={handleZipCodeChange}
        onSubDistrictSelect={handleSubDistrictSelect}
      />

      {/* ═══════════════════════════════════════════════════════
          บัญชีธนาคาร + ผู้ติดต่อฉุกเฉิน
          ═══════════════════════════════════════════════════════ */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <ContentCard
          title="บัญชีธนาคาร"
          headerAction={
            <Button type="button" variant="outline" size="sm" onClick={addBankAccount}>
              <Plus className="h-4 w-4 mr-1" />
              เพิ่มบัญชี
            </Button>
          }
        >
          <div className="space-y-4">
            {(formData.bank_accounts ?? []).map((account, index) => (
              <div
                key={index}
                className="relative grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-lg border bg-muted/30"
              >
                <div className="absolute -top-3 left-3 bg-background px-2 text-xs font-medium text-muted-foreground">
                  บัญชีที่ {index + 1}
                </div>
                {(formData.bank_accounts ?? []).length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeBankAccount(index)}
                    className="absolute top-2 right-2 p-1.5 rounded-md text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                    title="ลบบัญชี"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
                <ComboboxSelect
                  label="ธนาคาร"
                  options={options.banks}
                  value={account.bank_id ?? ""}
                  onValueChange={(v) => handleBankChange(index, "bank_id", v || null)}
                  placeholder="— เลือกธนาคาร —"
                />
                <FormInput
                  name={`bank_accounts.${index}.account_name`}
                  label="ชื่อบัญชี"
                  placeholder="กรอกชื่อบัญชี"
                  value={account.account_name ?? ""}
                  onChange={(e) => handleBankChange(index, "account_name", e.target.value)}
                  error={errors[`bank_accounts.${index}.account_name`]}
                />
                <FormInput
                  name={`bank_accounts.${index}.account_number`}
                  label="เลขบัญชี"
                  placeholder="กรอกเลขบัญชี"
                  value={account.account_number ?? ""}
                  onChange={(e) => handleBankChange(index, "account_number", e.target.value)}
                  error={errors[`bank_accounts.${index}.account_number`]}
                />
              </div>
            ))}
          </div>
        </ContentCard>

        <ContentCard title="ผู้ติดต่อฉุกเฉิน">
          <div className="grid grid-cols-1 gap-4">
            <FormInput
              name="emergency_contact_name"
              label="ชื่อผู้ติดต่อ"
              placeholder="กรอกชื่อ-นามสกุล"
              value={formData.emergency_contact_name}
              onChange={(e) => handleChange("emergency_contact_name", e.target.value)}
              required
              maxLength={255}
              error={errors.emergency_contact_name}
            />
            <FormInput
              name="emergency_phone_number"
              label="เบอร์โทร"
              placeholder="0812345678"
              value={formData.emergency_phone_number}
              onChange={(e) => handleChange("emergency_phone_number", e.target.value)}
              required
              maxLength={20}
              error={errors.emergency_phone_number}
            />
            <FormInput
              name="emergency_contact_relationship"
              label="ความสัมพันธ์"
              placeholder="เช่น พ่อ แม่ สามี ภรรยา"
              value={formData.emergency_contact_relationship}
              onChange={(e) => handleChange("emergency_contact_relationship", e.target.value)}
              required
              maxLength={255}
              error={errors.emergency_contact_relationship}
            />
          </div>
        </ContentCard>
      </div>

      {/* ═══════════════════════════════════════════════════════
          เอกสาร — Multi-file upload with grid layout
          ═══════════════════════════════════════════════════════ */}
      <ContentCard title="เอกสาร">
        <FormFileUpload
          name="documents"
          label="อัพโหลดเอกสาร (รูปภาพ, PDF)"
          allowMultiple
          maxFiles={20}
          maxFileSize="10MB"
          acceptedFileTypes={["image/*", "application/pdf"]}
          gridColumns={4}
          allowDownload
          allowPdfPreview
          pdfPreviewHeight={140}
          styleItemPanelAspectRatio="0.75"
          initialFileUrls={
            employee?.document_urls?.map((doc) => ({
              source: doc.url,
              name: doc.name,
            })) ?? []
          }
          onUpdateFiles={(items) => {
            const newFiles = items
              .filter((item) => item.origin === 1)
              .map((item) => item.file as unknown as File);
            setDocumentFiles(newFiles);
          }}
          onRemoveServerFile={(source) => {
            const doc = employee?.document_urls?.find((d) => d.url === source);
            if (doc) {
              setDeletedDocumentIds((prev) => [...prev, doc.id]);
            }
          }}
        />
      </ContentCard>

      {/* ─── Actions ─── */}
      <div className="flex items-center justify-end gap-3">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push("/employees")}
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
