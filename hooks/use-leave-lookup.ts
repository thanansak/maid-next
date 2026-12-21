import { useState, useEffect, useCallback } from "react";
import { fetchLeaveDayFormOptions } from "@/services/leave-day-options";
import type { ComboboxOption } from "@/types/shared";

// ============================================================
// Types
// ============================================================

interface UseLeaveLookupOptions {
  /** true = ไม่โหลดทันที ต้องเรียก load() เอง (เหมาะกับ time-attendance) */
  lazy?: boolean;
}

interface UseLeaveLookupReturn {
  employeeMap: Record<string, string>;
  leaveTypeMap: Record<string, string>;
  avatarMap: Record<string, string>;
  employeeOptions: ComboboxOption[];
  leaveTypeOptions: ComboboxOption[];
  isReady: boolean;
  /** เรียกเพื่อโหลดข้อมูล (ใช้กับ lazy mode, จะโหลดแค่ครั้งเดียว) */
  load: () => Promise<void>;
}

// ============================================================
// Hook
// ============================================================

/**
 * Hook สำหรับ lookup ข้อมูลพนักงาน, ประเภทการลา, และ avatar
 * ใช้ร่วมกันระหว่างหน้า แจ้งลา และ เข้างาน
 *
 * @example
 * // Eager (โหลดทันที)
 * const { employeeMap, leaveTypeMap, avatarMap } = useLeaveLookup();
 *
 * // Lazy (โหลดตอนกด)
 * const { employeeMap, load } = useLeaveLookup({ lazy: true });
 * const handleClick = async () => { await load(); ... };
 */
export function useLeaveLookup(
  options: UseLeaveLookupOptions = {}
): UseLeaveLookupReturn {
  const { lazy = false } = options;

  const [employeeMap, setEmployeeMap] = useState<Record<string, string>>({});
  const [leaveTypeMap, setLeaveTypeMap] = useState<Record<string, string>>({});
  const [avatarMap, setAvatarMap] = useState<Record<string, string>>({});
  const [employeeOptions, setEmployeeOptions] = useState<ComboboxOption[]>([]);
  const [leaveTypeOptions, setLeaveTypeOptions] = useState<ComboboxOption[]>([]);
  const [isReady, setIsReady] = useState(false);

  const load = useCallback(async () => {
    if (isReady) return;
    const opts = await fetchLeaveDayFormOptions();
    setEmployeeMap(
      Object.fromEntries(opts.allEmployees.map((e) => [e.value, e.label]))
    );
    setLeaveTypeMap(
      Object.fromEntries(opts.leaveTypes.map((lt) => [lt.value, lt.label]))
    );
    setAvatarMap(opts.avatarMap);
    setEmployeeOptions(opts.allEmployees);
    setLeaveTypeOptions(opts.leaveTypes);
    setIsReady(true);
  }, [isReady]);

  // Eager mode: โหลดทันที
  useEffect(() => {
    if (!lazy) {
      load();
    }
  }, [lazy, load]);

  return {
    employeeMap,
    leaveTypeMap,
    avatarMap,
    employeeOptions,
    leaveTypeOptions,
    isReady,
    load,
  };
}
