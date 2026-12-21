"use client";

import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ContentCard } from "@/components/shared/content-card";
import { DataTable } from "@/components/shared/data-table";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { PageHeader } from "@/components/shared/page-header";
import { ComboboxSelect } from "@/components/shared/combobox-select";
import { DateRangePicker } from "@/components/shared/date-range-picker";
import { getLeaveDayColumns } from "@/components/leave-days/leave-day-columns";
import { LeaveDetailDialog } from "@/components/leave-days/leave-detail-dialog";
import { LeaveDayFormDialog } from "@/components/leave-days/leave-day-form-dialog";
import { leaveDayService } from "@/services/leave-day";
import { useCrud } from "@/hooks/use-crud";
import { usePermission } from "@/hooks/use-permission";
import { useLeaveLookup } from "@/hooks/use-leave-lookup";
import type { LeaveDayData, LeaveDayFormData } from "@/types/leave-day";
import type { ComboboxOption, PageContentProps } from "@/types/shared";

// ============================================================
// Constants
// ============================================================

const STATUS_OPTIONS: ComboboxOption[] = [
  { value: "approved", label: "อนุมัติ" },
  { value: "not_approved", label: "ไม่อนุมัติ" },
];

// ============================================================
// Leave Day Content (Client Component)
// ============================================================

export function LeaveDayContent({ title, description }: PageContentProps) {
  const { can } = usePermission();
  const {
    items: leaveDays,
    isLoading,
    dialogOpen,
    setDialogOpen,
    editing,
    handleCreate,
    handleEdit,
    handleSubmit,
    deleteTarget,
    handleDeleteClick,
    clearDeleteTarget,
    handleDeleteConfirm,
  } = useCrud<LeaveDayData, LeaveDayFormData>({ service: leaveDayService });

  // ── Lookup maps (eager) ──
  const {
    employeeMap,
    leaveTypeMap,
    avatarMap,
    employeeOptions,
    leaveTypeOptions,
  } = useLeaveLookup();

  // ── Filter state ──
  const [searchText, setSearchText] = useState("");
  const [filterEmployee, setFilterEmployee] = useState("");
  const [filterLeaveType, setFilterLeaveType] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [filterDateFrom, setFilterDateFrom] = useState("");
  const [filterDateTo, setFilterDateTo] = useState("");

  const hasActiveFilters =
    searchText ||
    filterEmployee ||
    filterLeaveType ||
    filterStatus ||
    filterDateFrom ||
    filterDateTo;

  const clearFilters = () => {
    setSearchText("");
    setFilterEmployee("");
    setFilterLeaveType("");
    setFilterStatus("");
    setFilterDateFrom("");
    setFilterDateTo("");
  };

  // ── Filtered data ──
  const filteredLeaveDays = useMemo(() => {
    return leaveDays.filter((ld) => {
      if (searchText) {
        const q = searchText.toLowerCase();
        const empName = employeeMap[ld.employee_id]?.toLowerCase() ?? "";
        const typeName = leaveTypeMap[ld.leave_type_id]?.toLowerCase() ?? "";
        const note = ld.note?.toLowerCase() ?? "";
        if (!empName.includes(q) && !typeName.includes(q) && !note.includes(q))
          return false;
      }
      if (filterEmployee && ld.employee_id !== filterEmployee) return false;
      if (filterLeaveType && ld.leave_type_id !== filterLeaveType) return false;
      if (filterStatus && ld.status !== filterStatus) return false;
      if (filterDateFrom && ld.start_date < filterDateFrom) return false;
      if (filterDateTo && ld.start_date > filterDateTo) return false;
      return true;
    });
  }, [
    leaveDays,
    searchText,
    filterEmployee,
    filterLeaveType,
    filterStatus,
    filterDateFrom,
    filterDateTo,
    employeeMap,
    leaveTypeMap,
  ]);

  // ── View modal ──
  const [viewing, setViewing] = useState<LeaveDayData | null>(null);

  // ── Columns ──
  const columns = useMemo(
    () =>
      getLeaveDayColumns({
        onEdit: handleEdit,
        onDelete: handleDeleteClick,
        onView: setViewing,
        employeeMap,
        leaveTypeMap,
      }),
    [handleEdit, handleDeleteClick, employeeMap, leaveTypeMap],
  );

  return (
    <div className="space-y-6">
      <PageHeader title={title} description={description}>
        {can("leave_days.create") && (
          <Button onClick={handleCreate}>เพิ่มข้อมูล</Button>
        )}
      </PageHeader>

      {/* ── Advanced Filters ── */}
      <ContentCard>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">
              ค้นหา
            </label>
            <Input
              placeholder="ชื่อพนักงาน, ประเภทการลา, หมายเหตุ..."
              className="h-9"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
            />
          </div>
          <ComboboxSelect
            label="พนักงาน"
            options={employeeOptions}
            value={filterEmployee}
            onValueChange={(v) => setFilterEmployee(v ?? "")}
            placeholder="ทุกคน"
          />
          <ComboboxSelect
            label="ประเภทการลา"
            options={leaveTypeOptions}
            value={filterLeaveType}
            onValueChange={(v) => setFilterLeaveType(v ?? "")}
            placeholder="ทุกประเภท"
          />
          <ComboboxSelect
            label="สถานะ"
            options={STATUS_OPTIONS}
            value={filterStatus}
            onValueChange={(v) => setFilterStatus(v ?? "")}
            placeholder="ทุกสถานะ"
          />
          <DateRangePicker
            label="ช่วงวันที่ลา"
            valueFrom={filterDateFrom}
            valueTo={filterDateTo}
            onChange={(from, to) => {
              setFilterDateFrom(from ?? "");
              setFilterDateTo(to ?? "");
            }}
            placeholder="เลือกช่วงวันที่ลา"
          />
        </div>

        {hasActiveFilters && (
          <div className="flex items-center justify-between mt-3">
            <p className="text-xs text-muted-foreground">
              แสดง {filteredLeaveDays.length} จาก {leaveDays.length} รายการ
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

      <DataTable
        columns={columns}
        data={filteredLeaveDays}
        loading={isLoading}
      />

      <LeaveDayFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        leaveDay={editing}
        onSubmit={handleSubmit}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && clearDeleteTarget()}
        title="ลบรายการแจ้งลา"
        description={`คุณต้องการลบรายการแจ้งลานี้ใช่หรือไม่? การกระทำนี้ไม่สามารถย้อนกลับได้`}
        confirmLabel="ลบ"
        variant="destructive"
        onConfirm={handleDeleteConfirm}
      />

      <LeaveDetailDialog
        leaveDay={viewing}
        open={!!viewing}
        onOpenChange={(open) => !open && setViewing(null)}
        employeeMap={employeeMap}
        leaveTypeMap={leaveTypeMap}
        avatarMap={avatarMap}
      />
    </div>
  );
}
