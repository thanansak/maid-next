"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { DataTable } from "@/components/shared/data-table";
import { PageHeader } from "@/components/shared/page-header";
import { DatePicker } from "@/components/shared/date-picker";
import { ContentTabs } from "@/components/shared/content-tabs";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { getDailyAttendanceColumns } from "@/components/time-attendances/time-attendance-columns";
import { TimeAttendanceHistory } from "@/components/time-attendances/time-attendance-history";
import { LeaveDetailDialog } from "@/components/leave-days/leave-detail-dialog";
import { timeAttendanceService } from "@/services/time-attendance";
import { leaveDayService } from "@/services/leave-day";
import { useLeaveLookup } from "@/hooks/use-leave-lookup";
import { toast } from "sonner";
import api from "@/lib/axios";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ContentCard } from "@/components/shared/content-card";
import { ComboboxSelect } from "@/components/shared/combobox-select";
import { CheckListIcon, Clock01Icon } from "@hugeicons/core-free-icons";
import { CalendarDays, CheckCheck, Flag, Loader2 } from "lucide-react";
import type { ComboboxOption, PageContentProps } from "@/types/shared";
import type {
  DailyAttendanceRow,
  DailyAttendanceResponse,
  TimeAttendancePayload,
  AttendanceStats,
  AttendanceFilters,
} from "@/types/time-attendance";
import type { LeaveDayData } from "@/types/leave-day";
import type { WorkAssignmentData } from "@/types/work-assignment";

// ============================================================
// Types & Constants
// ============================================================

interface EmployeeItem {
  id: string;
  first_name: string;
  last_name: string;
  type: string;
  publish: boolean;
}

const INITIAL_FILTERS: AttendanceFilters = {
  search: "",
  workAssignmentId: "",
  status: "",
};

const STATUS_FILTER_OPTIONS = [
  { value: "present", label: "มา" },
  { value: "absent", label: "ไม่มา" },
  { value: "leave", label: "ลา" },
  { value: "unchecked", label: "ยังไม่เช็ค" },
];

// ============================================================
// Helpers
// ============================================================

/** คำนวณสถิติสถานะการเข้างาน */
function computeStats(rows: DailyAttendanceRow[]): AttendanceStats {
  return {
    total: rows.length,
    present: rows.filter((r) => r.status === "present").length,
    absent: rows.filter((r) => r.status === "absent").length,
    leave: rows.filter((r) => r.status === "leave").length,
    unchecked: rows.filter((r) => r.status === null).length,
  };
}

/** กรองข้อมูลฝั่ง client-side */
function filterRows(
  rows: DailyAttendanceRow[],
  filters: AttendanceFilters,
): DailyAttendanceRow[] {
  return rows.filter((row) => {
    if (filters.search) {
      const name = row.employee
        ? `${row.employee.first_name} ${row.employee.last_name}`
        : "";
      if (!name.toLowerCase().includes(filters.search.toLowerCase()))
        return false;
    }
    if (
      filters.workAssignmentId &&
      row.work_assignment_id !== filters.workAssignmentId
    )
      return false;
    if (filters.status) {
      if (filters.status === "unchecked") {
        if (row.status !== null) return false;
      } else {
        if (row.status !== filters.status) return false;
      }
    }
    return true;
  });
}

// ============================================================
// Component
// ============================================================

export function TimeAttendanceContent({
  title,
  description,
}: PageContentProps) {
  // ── State ──────────────────────────────────────────────
  const [historyKey, setHistoryKey] = useState(0);
  const [date, setDate] = useState<string | null>(
    new Date().toISOString().split("T")[0],
  );
  const [rows, setRows] = useState<DailyAttendanceRow[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [filters, setFilters] = useState<AttendanceFilters>(INITIAL_FILTERS);

  // Options (dropdowns)
  const [employeeOptions, setEmployeeOptions] = useState<ComboboxOption[]>([]);
  const [workAssignmentOptions, setWorkAssignmentOptions] = useState<
    ComboboxOption[]
  >([]);
  const [publicHoliday, setPublicHoliday] =
    useState<DailyAttendanceResponse["public_holiday"]>(null);

  const updateFilter = <K extends keyof AttendanceFilters>(
    key: K,
    value: AttendanceFilters[K],
  ) => setFilters((prev) => ({ ...prev, [key]: value }));

  const hasActiveFilters =
    filters.search !== "" ||
    filters.workAssignmentId !== "" ||
    filters.status !== "";

  const clearFilters = () => setFilters(INITIAL_FILTERS);

  // Fetch options (once)
  useEffect(() => {
    Promise.all([
      api.get<EmployeeItem[]>("/api/employees"),
      api.get<WorkAssignmentData[]>("/api/work-assignments"),
    ]).then(([empRes, waRes]) => {
      setEmployeeOptions(
        empRes.data
          .filter((e) => e.publish && e.type === "reserve")
          .map((e) => ({
            value: e.id,
            label: `${e.first_name} ${e.last_name}`,
          })),
      );
      setWorkAssignmentOptions(
        waRes.data.map((wa) => ({
          value: wa.id,
          label: wa.property?.project_name ?? `สถานที่ #${wa.id.slice(0, 8)}`,
        })),
      );
    });
  }, []);

  // Fetch daily attendance
  const fetchDaily = useCallback(async (d: string) => {
    setIsLoading(true);
    try {
      const res = await timeAttendanceService.getDaily(d);
      setRows(res.data.rows);
      setPublicHoliday(res.data.public_holiday);
    } catch {
      toast.error("โหลดข้อมูลไม่สำเร็จ");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (date) fetchDaily(date);
  }, [date, fetchDaily]);

  // ── Client-side filtering & stats ─────────────────────
  const filteredRows = useMemo(
    () => filterRows(rows, filters),
    [rows, filters],
  );
  const stats = useMemo(() => computeStats(rows), [rows]);

  // Auto-save handler (with optimistic update to avoid flicker)
  const saveAttendance = useCallback(
    async (
      row: DailyAttendanceRow,
      updates: Partial<TimeAttendancePayload>,
    ) => {
      if (!date) return;

      const newStatus = updates.status ?? row.status ?? "present";
      const shouldClearReplacement = newStatus === "present";

      const resolvedReplacementId = shouldClearReplacement
        ? null
        : "replacement_employee_id" in updates
          ? updates.replacement_employee_id
          : (row.replacement_employee_id ?? undefined);

      const payload: TimeAttendancePayload = {
        date,
        employee_id: row.employee_id,
        work_assignment_id: row.work_assignment_id ?? undefined,
        type: updates.type ?? row.type ?? "permanent",
        status: newStatus,
        note: updates.note ?? row.note ?? undefined,
        replacement_employee_id: resolvedReplacementId,
      };

      // ── Optimistic update (prevents flicker) ──
      setRows((prev) =>
        prev.map((r) =>
          r.employee_id === row.employee_id
            ? {
                ...r,
                type: payload.type as DailyAttendanceRow["type"],
                status: payload.status as DailyAttendanceRow["status"],
                note: payload.note ?? null,
                replacement_employee_id:
                  (resolvedReplacementId as string) ?? null,
              }
            : r,
        ),
      );

      try {
        const res = await timeAttendanceService.upsert(payload);
        const saved = res.data;

        // ── Reconcile with server response ──
        setRows((prev) =>
          prev.map((r) =>
            r.employee_id === row.employee_id
              ? {
                  ...r,
                  replacement_employee_id:
                    saved.replacement_employee_id ?? null,
                  replacement_employee: saved.replacement_employee ?? null,
                }
              : r,
          ),
        );
        toast.success("บันทึกสำเร็จ");
      } catch {
        // ── Revert on error ──
        setRows((prev) =>
          prev.map((r) => (r.employee_id === row.employee_id ? { ...row } : r)),
        );
        toast.error("บันทึกไม่สำเร็จ");
      }
    },
    [date],
  );

  const handleStatusChange = useCallback(
    (row: DailyAttendanceRow, status: string) =>
      saveAttendance(row, { status }),
    [saveAttendance],
  );

  const handleNoteChange = useCallback(
    (row: DailyAttendanceRow, note: string) => saveAttendance(row, { note }),
    [saveAttendance],
  );

  const handleReplacementChange = useCallback(
    (row: DailyAttendanceRow, employeeId: string | null) =>
      saveAttendance(row, { replacement_employee_id: employeeId }),
    [saveAttendance],
  );

  // ── Bulk mark all present ─────────────────────────────
  const [showBulkConfirm, setShowBulkConfirm] = useState(false);
  const [isBulkSaving, setIsBulkSaving] = useState(false);

  /** คำนวณ eligible rows = rows ที่แสดงอยู่ + ยังไม่ได้ลา (leave_day_id) + ยังไม่ได้เป็น "มา" */
  const bulkEligibleRows = useMemo(
    () => filteredRows.filter((r) => !r.leave_day_id && r.status !== "present"),
    [filteredRows],
  );

  const bulkConfirmDescription = useMemo(() => {
    const target = hasActiveFilters
      ? `พนักงานที่กรองอยู่ ${filteredRows.length} คน`
      : `พนักงานทั้งหมด ${rows.length} คน`;
    const eligible = bulkEligibleRows.length;
    const skippedLeave = filteredRows.filter((r) => !!r.leave_day_id).length;
    const alreadyPresent = filteredRows.filter(
      (r) => r.status === "present" && !r.leave_day_id,
    ).length;

    const parts = [`จะเปลี่ยนสถานะเป็น "มา" สำหรับ${target}`];
    if (eligible === 0) {
      parts.push("ไม่มีรายการที่ต้องอัปเดต");
    } else {
      parts.push(`อัปเดต ${eligible} รายการ`);
    }
    if (alreadyPresent > 0) parts.push(`(มาอยู่แล้ว ${alreadyPresent} คน)`);
    if (skippedLeave > 0) parts.push(`(ข้ามใบลา ${skippedLeave} คน)`);

    return parts.join(" · ");
  }, [hasActiveFilters, filteredRows, rows.length, bulkEligibleRows]);

  const handleBulkMarkPresent = useCallback(async () => {
    if (!date || bulkEligibleRows.length === 0) {
      setShowBulkConfirm(false);
      return;
    }

    const employeeIds = bulkEligibleRows.map((r) => r.employee_id);

    // Optimistic update
    setRows((prev) =>
      prev.map((r) =>
        employeeIds.includes(r.employee_id)
          ? {
              ...r,
              status: "present" as const,
              replacement_employee_id: null,
              replacement_employee: null,
            }
          : r,
      ),
    );
    setShowBulkConfirm(false);
    setIsBulkSaving(true);

    try {
      const res = await timeAttendanceService.bulkUpdateStatus({
        date,
        status: "present",
        employee_ids: employeeIds,
      });

      const { updated, skipped } = res.data;
      toast.success(
        `บันทึกสำเร็จ: อัปเดต ${updated} คน` +
          (skipped > 0 ? ` (ข้ามใบลา ${skipped} คน)` : ""),
      );

      // Refetch เพื่อ sync state กับ server ให้ชัวร์
      await fetchDaily(date);
    } catch {
      toast.error("บันทึกไม่สำเร็จ กรุณาลองใหม่อีกครั้ง");
      // Revert — refetch from server
      await fetchDaily(date);
    } finally {
      setIsBulkSaving(false);
    }
  }, [date, bulkEligibleRows, fetchDaily]);

  // ── Leave Day View (lazy-loaded) ──────────────────────
  const {
    employeeMap: leaveEmployeeMap,
    leaveTypeMap,
    avatarMap: leaveAvatarMap,
    load: loadLeaveLookup,
  } = useLeaveLookup({ lazy: true });

  const [viewingLeave, setViewingLeave] = useState<LeaveDayData | null>(null);

  const handleViewLeave = useCallback(
    async (row: DailyAttendanceRow) => {
      if (!row.leave_day_id) return;
      try {
        await loadLeaveLookup();
        const res = await leaveDayService.getAll();
        const leaveDay = (res.data as LeaveDayData[]).find(
          (ld) => ld.id === row.leave_day_id,
        );
        if (leaveDay) {
          setViewingLeave(leaveDay);
        } else {
          toast.error("ไม่พบข้อมูลใบลา");
        }
      } catch {
        toast.error("โหลดข้อมูลใบลาไม่สำเร็จ");
      }
    },
    [loadLeaveLookup],
  );

  const columns = useMemo(
    () =>
      getDailyAttendanceColumns({
        onStatusChange: handleStatusChange,
        onNoteChange: handleNoteChange,
        onReplacementChange: handleReplacementChange,
        onViewLeave: handleViewLeave,
        employeeOptions,
      }),
    [
      handleStatusChange,
      handleNoteChange,
      handleReplacementChange,
      handleViewLeave,
      employeeOptions,
    ],
  );

  // ── Format date & stats ───────────────────────────────
  const displayDate = date
    ? new Date(date).toLocaleDateString("th-TH", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "";

  // ── Daily check-in content (extracted for tab) ─────────
  const datePickerAccessory = (
    <DatePicker
      label=""
      value={date}
      onChange={setDate}
      placeholder="เลือกวันที่"
      futureYears={1}
    />
  );

  const dailyContent = (
    <div className="space-y-6">
      {/* Date badge + Stats */}
      {displayDate && (
        <div className="space-y-2">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <p className="flex items-center text-sm text-muted-foreground">
              <CalendarDays className="w-4 h-4 mr-2" /> แสดงข้อมูลวันที่:{" "}
              <span className="font-medium text-foreground ml-1">
                {displayDate}
              </span>
            </p>
            <div className="flex items-center gap-2">
              <Badge variant="outline">ทั้งหมด {stats.total}</Badge>
              <Badge variant="default">มา {stats.present}</Badge>
              <Badge variant="destructive">ไม่มา {stats.absent}</Badge>
              <Badge variant="secondary">ลา {stats.leave}</Badge>
              {stats.unchecked > 0 && (
                <Badge variant="outline" className="border-dashed">
                  ยังไม่เช็ค {stats.unchecked}
                </Badge>
              )}
            </div>
          </div>

          {/* Public Holiday Banner */}
          {publicHoliday && (
            <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-2 dark:border-amber-800 dark:bg-amber-950">
              <Flag className="w-5 h-5 text-amber-600 dark:text-amber-400" />
              <p className="text-sm font-medium text-amber-800 dark:text-amber-200">
                วันหยุดนักขัตฤกษ์: {publicHoliday.title}
                {publicHoliday.amount_per_day != null && (
                  <span className="ml-2 text-xs font-normal text-amber-600 dark:text-amber-400">
                    (ค่าแรงพิเศษ {publicHoliday.amount_per_day.toLocaleString()}{" "}
                    บาท/วัน)
                  </span>
                )}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Advanced Search */}
      <ContentCard>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">
              ค้นหาพนักงาน
            </label>
            <Input
              placeholder="พิมพ์ชื่อพนักงาน..."
              className="h-9"
              value={filters.search}
              onChange={(e) => updateFilter("search", e.target.value)}
            />
          </div>
          <ComboboxSelect
            label="สถานที่ปฏิบัติงาน"
            options={workAssignmentOptions}
            value={filters.workAssignmentId}
            onValueChange={(val) => updateFilter("workAssignmentId", val)}
            placeholder="ทั้งหมด"
          />
          <ComboboxSelect
            label="สถานะ"
            options={STATUS_FILTER_OPTIONS}
            value={filters.status}
            onValueChange={(val) => updateFilter("status", val)}
            placeholder="ทั้งหมด"
          />
        </div>

        {hasActiveFilters && (
          <div className="flex items-center justify-between">
            <p className="text-xs text-muted-foreground">
              แสดง {filteredRows.length} จาก {rows.length} รายการ
            </p>
            <button
              type="button"
              className="text-xs text-muted-foreground hover:text-foreground underline underline-offset-2 transition-colors"
              onClick={clearFilters}
            >
              ล้างตัวกรอง
            </button>
          </div>
        )}
      </ContentCard>

      {/* Bulk Action */}
      <div className="flex items-center justify-end">
        <Button
          size="sm"
          variant="outline"
          disabled={isBulkSaving || bulkEligibleRows.length === 0}
          onClick={() => setShowBulkConfirm(true)}
        >
          {isBulkSaving ? (
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          ) : (
            <CheckCheck className="w-4 h-4 mr-2" />
          )}
          {isBulkSaving
            ? "กำลังบันทึก..."
            : `มาทั้งหมด (${bulkEligibleRows.length})`}
        </Button>
      </div>

      {/* Table */}
      <DataTable columns={columns} data={filteredRows} loading={isLoading} />

      {/* Leave Day Detail Modal */}
      <LeaveDetailDialog
        leaveDay={viewingLeave}
        open={!!viewingLeave}
        onOpenChange={(open) => !open && setViewingLeave(null)}
        employeeMap={leaveEmployeeMap}
        leaveTypeMap={leaveTypeMap}
        avatarMap={leaveAvatarMap}
      />

      {/* Bulk Mark Present Confirm */}
      <ConfirmDialog
        open={showBulkConfirm}
        onOpenChange={setShowBulkConfirm}
        title="ยืนยันเช็คมาทั้งหมด"
        description={bulkConfirmDescription}
        confirmLabel="ยืนยัน มาทั้งหมด"
        onConfirm={handleBulkMarkPresent}
      />
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <PageHeader title={title} description={description} />

      {/* Tabs */}
      <ContentTabs
        hashSync
        onValueChange={(val) => {
          if (val === "history") setHistoryKey((k) => k + 1);
        }}
        tabs={[
          {
            value: "daily",
            label: "เข้างาน",
            icon: CheckListIcon,
            content: dailyContent,
            rightAccessory: datePickerAccessory,
          },
          {
            value: "history",
            label: "ประวัติ",
            icon: Clock01Icon,
            content: <TimeAttendanceHistory key={historyKey} />,
          },
        ]}
      />
    </div>
  );
}
