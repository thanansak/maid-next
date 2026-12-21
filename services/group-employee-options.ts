import api from "@/lib/axios";
import type { ComboboxOption } from "@/types/shared";

interface EmployeeItem {
  id: string;
  first_name: string;
  last_name: string;
  publish: boolean;
}

export interface GroupEmployeeFormOptions {
  employees: ComboboxOption[];
}

/**
 * Fetch dropdown options needed by the GroupEmployeeManageDialog.
 * Returns only published employees as ComboboxOption[].
 */
export async function fetchGroupEmployeeFormOptions(): Promise<GroupEmployeeFormOptions> {
  const { data } = await api.get<EmployeeItem[]>("/api/employees");

  return {
    employees: data
      .filter((e) => e.publish)
      .map((e) => ({
        value: e.id,
        label: `${e.first_name} ${e.last_name}`,
      })),
  };
}
