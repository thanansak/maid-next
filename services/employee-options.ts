import api from "@/lib/axios";
import type { EmployeeFormOptions } from "@/types/employee-options";

interface TitleItem {
  id: string;
  title: string;
  publish: boolean;
}

interface BankItem {
  id: string;
  title_en: string;
  title_th: string;
  logo_url?: string | null;
  publish: boolean;
}

interface EnumItem {
  id: string;
  value: string;
  name: string;
}

/**
 * Fetch all dropdown options needed by the EmployeeForm.
 * Only includes published (active) items for selection.
 */
export async function fetchEmployeeFormOptions(): Promise<EmployeeFormOptions> {
  const [prefixes, genders, positions, eduLevels, empTypes, banks, contractStatuses] =
    await Promise.all([
      api.get<TitleItem[]>("/api/prefixes"),
      api.get<TitleItem[]>("/api/genders"),
      api.get<TitleItem[]>("/api/positions"),
      api.get<TitleItem[]>("/api/education-levels"),
      api.get<EnumItem[]>("/api/employee-types"),
      api.get<BankItem[]>("/api/banks"),
      api.get<EnumItem[]>("/api/employee-contract-statuses"),
    ]);

  return {
    prefixes: prefixes.data.filter((p) => p.publish).map((p) => ({ value: p.id, label: p.title })),
    genders: genders.data.filter((g) => g.publish).map((g) => ({ value: g.id, label: g.title })),
    positions: positions.data.filter((p) => p.publish).map((p) => ({ value: p.id, label: p.title })),
    educationLevels: eduLevels.data.filter((e) => e.publish).map((e) => ({
      value: e.id,
      label: e.title,
    })),
    employeeTypes: empTypes.data.map((t) => ({
      value: t.value,
      label: t.name,
    })),
    banks: banks.data.filter((b) => b.publish).map((b) => ({
      value: b.id,
      label: `${b.title_th} (${b.title_en})`,
      logo_url: b.logo_url ?? null,
    })),
    contractStatuses: contractStatuses.data.map((s) => ({
      value: s.value,
      label: s.name,
    })),
  };
}
