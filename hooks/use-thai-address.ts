"use client";

import { useState, useCallback } from "react";
import {
  getSubDistrictNames,
  getDistrictNames,
  getProvinceName,
  getAutoSuggestion,
} from "thai-data";
import type { EmployeeAddressFormData } from "@/types/employee";
import type { SelectOption } from "@/types/shared";

// ============================================================
// Types
// ============================================================
interface UseThaiAddressReturn {
  /** Dropdown options when multiple sub-districts match the zip code */
  subDistrictOptions: SelectOption[];
  /** Handle zip code input — triggers auto-fill when 5 digits */
  handleZipCodeChange: (value: string, currentAddress: EmployeeAddressFormData) => EmployeeAddressFormData;
  /** Handle sub-district selection from dropdown */
  handleSubDistrictSelect: (subDistrict: string, zipCode: string, currentAddress: EmployeeAddressFormData) => EmployeeAddressFormData;
}

// ============================================================
// Hook
// ============================================================

/**
 * Custom hook for Thai address auto-fill.
 *
 * Given a 5-digit zip code, looks up sub-districts, districts, and provinces
 * from the `thai-data` package (client-side, no API call needed).
 *
 * Usage:
 * ```ts
 * const { subDistrictOptions, handleZipCodeChange, handleSubDistrictSelect } = useThaiAddress();
 * ```
 */
export function useThaiAddress(): UseThaiAddressReturn {
  const [subDistrictOptions, setSubDistrictOptions] = useState<SelectOption[]>([]);

  const handleZipCodeChange = useCallback(
    (value: string, currentAddress: EmployeeAddressFormData): EmployeeAddressFormData => {
      const updated = { ...currentAddress, zip_code: value };

      // Only lookup when 5 digits entered
      if (value.length !== 5) {
        setSubDistrictOptions([]);
        return updated;
      }

      const subDistricts = getSubDistrictNames(value);
      const districts = getDistrictNames(value);
      const province = getProvinceName(value);

      if (subDistricts.length === 0) {
        setSubDistrictOptions([]);
        return updated;
      }

      if (subDistricts.length === 1) {
        // Single result → auto-fill everything
        setSubDistrictOptions([]);
        return {
          ...updated,
          sub_district: subDistricts[0],
          district: districts[0] ?? "",
          province: province ?? "",
        };
      }

      // Multiple sub-districts → show dropdown
      setSubDistrictOptions(
        subDistricts.map((name) => ({ value: name, label: name })),
      );
      return {
        ...updated,
        sub_district: "",
        district: districts.length === 1 ? districts[0] : "",
        province: province ?? "",
      };
    },
    [],
  );

  const handleSubDistrictSelect = useCallback(
    (
      subDistrict: string,
      zipCode: string,
      currentAddress: EmployeeAddressFormData,
    ): EmployeeAddressFormData => {
      const suggestion = getAutoSuggestion(zipCode, subDistrict);
      return {
        ...currentAddress,
        sub_district: subDistrict,
        district:
          (typeof suggestion.districtName === "string"
            ? suggestion.districtName
            : "") || currentAddress.district || "",
        province: suggestion.provinceName ?? currentAddress.province ?? "",
      };
    },
    [],
  );

  return { subDistrictOptions, handleZipCodeChange, handleSubDistrictSelect };
}
