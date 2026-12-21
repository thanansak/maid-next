import api from "@/lib/axios";
import type { ComboboxOption } from "@/types/shared";

interface LeaveTypeItem {
  id: string;
  title: string;
  publish: boolean;
}

interface EmployeeItem {
  id: string;
  first_name: string;
  last_name: string;
  work_location?: string | null;
  avatar_url?: string | null;
  publish: boolean;
}

export interface LeaveDayFormOptions {
  leaveTypes: ComboboxOption[];
  /** เฉพาะที่ publish + มีสถานที่ — ใช้ใน form dropdown */
  employees: ComboboxOption[];
  /** ทั้งหมด รวมที่ unpublish — ใช้ใน table lookup */
  allEmployees: ComboboxOption[];
  /** employee_id → avatar_url */
  avatarMap: Record<string, string>;
  statuses: ComboboxOption[];
}

/**
 * Fetch dropdown options needed by the LeaveDayFormDialog.
 */
export async function fetchLeaveDayFormOptions(): Promise<LeaveDayFormOptions> {
  const [leaveTypes, employees] = await Promise.all([
    api.get<LeaveTypeItem[]>("/api/leave-types"),
    api.get<EmployeeItem[]>("/api/employees"),
  ]);

  return {
    leaveTypes: leaveTypes.data
      .filter((lt) => lt.publish)
      .map((lt) => ({ value: lt.id, label: lt.title })),
    // เฉพาะที่ publish + มีสถานที่ — ใช้ใน form dropdown เลือกพนักงานลา
    employees: employees.data
      .filter((e) => e.publish && e.work_location)
      .map((e) => ({
        value: e.id,
        label: `${e.first_name} ${e.last_name}`,
      })),
    // ทั้งหมด รวมที่ unpublish — ใช้ใน table lookup map
    allEmployees: employees.data
      .map((e) => ({
        value: e.id,
        label: `${e.first_name} ${e.last_name}`,
      })),
    avatarMap: Object.fromEntries(
      employees.data
        .filter((e) => e.avatar_url)
        .map((e) => [e.id, e.avatar_url as string])
    ),
    statuses: [
      { value: "approved",     label: "อนุมัติ" },
      { value: "not_approved", label: "ไม่อนุมัติ" },
    ],
  };
}
