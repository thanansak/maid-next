"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { DataTable } from "@/components/shared/data-table";
import { DateRangePicker } from "@/components/shared/date-range-picker";
import { ContentCard } from "@/components/shared/content-card";
import { ComboboxSelect } from "@/components/shared/combobox-select";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ClipboardList } from "lucide-react";
import { getAttendanceHistoryColumns } from "@/components/time-attendances/time-attendance-history-columns";
import { timeAttendanceService } from "@/services/time-attendance";
import { toast } from "sonner";
import api from "@/lib/axios";
import type { ComboboxOption } from "@/types/shared";
import type {
  AttendanceHistoryRow,
  AttendanceHistoryFilters,
} from "@/types/time-attendance";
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

function getMonthStart(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-01`;
}

function getToday(): string {
  return new Date().toISOString().split("T")[0];
}

const INITIAL_FILTERS: AttendanceHistoryFilters = {
  startDate: getMonthStart(),
  endDate: getToday(),
  employeeId: "",
  workAssignmentId: "",
  status: "",
};

const STATUS_FILTER_OPTIONS: ComboboxOption[] = [
  { value: "present", label: "มา" },
  { value: "absent", label: "ไม่มา" },
  { value: "leave", label: "ลา" },
];

// ============================================================
// Component
// ============================================================

export function TimeAttendanceHistory() {
  // ── State ──────────────────────────────────────────────
  const [rows, setRows] = useState<AttendanceHistoryRow[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [filters, setFilters] =
    useState<AttendanceHistoryFilters>(INITIAL_FILTERS);
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [total, setTotal] = useState(0);

  // Options (dropdowns)
  const [employeeOptions, setEmployeeOptions] = useState<ComboboxOption[]>([]);
  const [workAssignmentOptions, setWorkAssignmentOptions] = useState<
    ComboboxOption[]
  >([]);

  const updateFilter = <K extends keyof AttendanceHistoryFilters>(
    key: K,
    value: AttendanceHistoryFilters[K]
  ) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPage(1); // Reset to page 1 on filter change
  };

  const hasActiveFilters =
    filters.employeeId !== "" ||
    filters.workAssignmentId !== "" ||
    filters.status !== "";

  const clearFilters = () => {
    setFilters(INITIAL_FILTERS);
    setPage(1);
  };

  // Fetch options (once)
  useEffect(() => {
    Promise.all([
      api.get<EmployeeItem[]>("/api/employees"),
      api.get<WorkAssignmentData[]>("/api/work-assignments"),
    ]).then(([empRes, waRes]) => {
      setEmployeeOptions(
        empRes.data
          .filter((e) => e.publish)
          .map((e) => ({
            value: e.id,
            label: `${e.first_name} ${e.last_name}`,
          }))
      );
      setWorkAssignmentOptions(
        waRes.data.map((wa) => ({
          value: wa.id,
          label: wa.property?.project_name ?? `สถานที่ #${wa.id.slice(0, 8)}`,
        }))
      );
    });
  }, []);

  // Fetch history
  const fetchHistory = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await timeAttendanceService.getHistory({
        ...filters,
        page,
      });
      setRows(res.data.data);
      setLastPage(res.data.last_page);
      setTotal(res.data.total);
    } catch {
      toast.error("โหลดข้อมูลประวัติไม่สำเร็จ");
    } finally {
      setIsLoading(false);
    }
  }, [filters, page]);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  // ── Columns ────────────────────────────────────────────
  const columns = useMemo(() => getAttendanceHistoryColumns(), []);

  // ── Stats Summary ──────────────────────────────────────
  const stats = useMemo(() => {
    const present = rows.filter((r) => r.status === "present").length;
    const absent = rows.filter((r) => r.status === "absent").length;
    const leave = rows.filter((r) => r.status === "leave").length;
    return { present, absent, leave };
  }, [rows]);

  // ── Date display ───────────────────────────────────────
  const displayRange = (() => {
    const fmt = (d: string) =>
      new Date(d).toLocaleDateString("th-TH", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
    return `${fmt(filters.startDate)} — ${fmt(filters.endDate)}`;
  })();

  return (
    <div className="space-y-6">
      {/* Date range + Stats */}
      <div className="space-y-2">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <p className="flex items-center text-sm text-muted-foreground">
            <ClipboardList className="w-4 h-4 mr-2" /> แสดงข้อมูลช่วง:{" "}
            <span className="font-medium text-foreground ml-1">{displayRange}</span>
          </p>
          <div className="flex items-center gap-2">
            <Badge variant="outline">ทั้งหมด {total}</Badge>
            <Badge variant="default">มา {stats.present}</Badge>
            <Badge variant="destructive">ไม่มา {stats.absent}</Badge>
            <Badge variant="secondary">ลา {stats.leave}</Badge>
          </div>
        </div>
      </div>

      {/* Advanced Search */}
      <ContentCard>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="sm:col-span-2 lg:col-span-2">
            <DateRangePicker
              label="ช่วงวันที่"
              valueFrom={filters.startDate}
              valueTo={filters.endDate}
              onChange={(from, to) => {
                updateFilter("startDate", from ?? getMonthStart());
                updateFilter("endDate", to ?? getToday());
              }}
              placeholder="เลือกช่วงวันที่"
            />
          </div>
          <ComboboxSelect
            label="พนักงาน"
            options={employeeOptions}
            value={filters.employeeId}
            onValueChange={(val) => updateFilter("employeeId", val)}
            placeholder="ทั้งหมด"
          />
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
          <div className="flex items-center justify-between mt-3">
            <p className="text-xs text-muted-foreground">
              พบ {total} รายการ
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

      {/* Table */}
      <DataTable columns={columns} data={rows} loading={isLoading} pageSize={9999} />

      {/* Server-side Pagination */}
      {lastPage > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            หน้า {page} จาก {lastPage} ({total} รายการ)
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
            >
              ก่อนหน้า
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((p) => Math.min(lastPage, p + 1))}
              disabled={page >= lastPage}
            >
              ถัดไป
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
