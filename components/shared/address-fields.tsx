"use client";

import { FormInput } from "@/components/form/form-input";
import { ComboboxSelect } from "@/components/shared/combobox-select";
import { ContentCard } from "@/components/shared/content-card";
import type { SelectOption } from "@/types/shared";

// ============================================================
// Types
// ============================================================
interface AddressFieldsProps {
  /** Current address form data — accepts any address-like object */
  address: Record<string, any>;
  /** Validation errors keyed by `{namePrefix}{field}` */
  errors?: Partial<Record<string, string>>;
  /** Sub-district dropdown options (from useThaiAddress hook) */
  subDistrictOptions?: SelectOption[];
  /**
   * Prefix for form input `name` attributes and error keys.
   * - Pass `"address."` (default) for nested field binding, e.g. Employee form.
   * - Pass `""` for root-level binding, e.g. Customer Property form.
   */
  namePrefix?: string;
  /** Called when any manually-typed field changes */
  onFieldChange: (field: string, value: string) => void;
  /** Called when zip code changes (triggers auto-fill when 5 digits) */
  onZipCodeChange: (value: string) => void;
  /** Called when sub-district is selected from the dropdown */
  onSubDistrictSelect: (value: string) => void;
}

// ============================================================
// Constants
// ============================================================

const MANUAL_FIELDS = [
  { field: "house_no", label: "บ้านเลขที่", placeholder: "กรอกบ้านเลขที่" },
  { field: "village",  label: "หมู่บ้าน / หมู่ที่", placeholder: "กรอกหมู่บ้าน" },
  { field: "building", label: "อาคาร / คอนโด", placeholder: "กรอกชื่ออาคาร" },
  { field: "alley",    label: "ซอย", placeholder: "กรอกซอย" },
  { field: "road",     label: "ถนน", placeholder: "กรอกถนน" },
] as const;

// ============================================================
// Component
// ============================================================

/**
 * Reusable Thai address form section with zip code auto-fill support.
 *
 * Pair with `useThaiAddress()` hook.
 *
 * @example Employee form (nested address object):
 * ```tsx
 * <AddressFields
 *   address={formData.address}
 *   namePrefix="address."      // default — input names become "address.house_no" etc.
 *   ...
 * />
 * ```
 * @example Customer Property form (root-level fields):
 * ```tsx
 * <AddressFields
 *   address={addressState}
 *   namePrefix=""              // input names become "house_no" etc.
 *   ...
 * />
 * ```
 */
export function AddressFields({
  address,
  errors = {},
  subDistrictOptions = [],
  namePrefix = "address.",
  onFieldChange,
  onZipCodeChange,
  onSubDistrictSelect,
}: AddressFieldsProps) {
  const n = (field: string) => `${namePrefix}${field}`;

  return (
    <ContentCard title="ที่อยู่">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* ── Manual address fields ── */}
        {MANUAL_FIELDS.map(({ field, label, placeholder }) => (
          <FormInput
            key={field}
            name={n(field)}
            label={label}
            placeholder={placeholder}
            value={(address[field] as string) ?? ""}
            onChange={(e) => onFieldChange(field, e.target.value)}
            error={errors[n(field)]}
          />
        ))}

        {/* ── Zip code (auto-fill trigger) ── */}
        <FormInput
          name={n("zip_code")}
          label="รหัสไปรษณีย์"
          placeholder="กรอกรหัสไปรษณีย์"
          maxLength={5}
          value={(address.zip_code as string) ?? ""}
          onChange={(e) => onZipCodeChange(e.target.value)}
          error={errors[n("zip_code")]}
        />

        {/* ── Sub-district (dropdown if multiple results, input otherwise) ── */}
        {subDistrictOptions.length > 1 ? (
          <ComboboxSelect
            label="ตำบล / แขวง"
            options={subDistrictOptions}
            value={(address.sub_district as string) ?? ""}
            onValueChange={onSubDistrictSelect}
            placeholder="— เลือกตำบล —"
            error={errors[n("sub_district")]}
          />
        ) : (
          <FormInput
            name={n("sub_district")}
            label="ตำบล / แขวง"
            placeholder="กรอกตำบล/แขวง"
            value={(address.sub_district as string) ?? ""}
            onChange={(e) => onFieldChange("sub_district", e.target.value)}
            error={errors[n("sub_district")]}
          />
        )}

        {/* ── District + Province (auto-filled but still editable) ── */}
        <FormInput
          name={n("district")}
          label="อำเภอ / เขต"
          placeholder="กรอกอำเภอ/เขต"
          value={(address.district as string) ?? ""}
          onChange={(e) => onFieldChange("district", e.target.value)}
          error={errors[n("district")]}
        />
        <FormInput
          name={n("province")}
          label="จังหวัด"
          placeholder="กรอกจังหวัด"
          value={(address.province as string) ?? ""}
          onChange={(e) => onFieldChange("province", e.target.value)}
          error={errors[n("province")]}
        />
      </div>
    </ContentCard>
  );
}
