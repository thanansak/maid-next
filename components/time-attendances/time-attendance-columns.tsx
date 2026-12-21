"use client";

import { useState, useEffect } from "react";
import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { ComboboxSelect } from "@/components/shared/combobox-select";
import type { ComboboxOption } from "@/types/shared";
import type { DailyAttendanceRow } from "@/types/time-attendance";

// ============================================================
// Constants
// ============================================================

const STATUS_OPTIONS = [
  { value: "present", label: "มา" },
  { value: "absent", label: "ไม่มา" },
  { value: "leave", label: "ลา" },
];

/** เช็คว่า row นี้ถูก auto-sync จากใบลาหรือไม่ */
function isLeaveLinked(row: DailyAttendanceRow): boolean {
  return !!row.leave_day_id;
}

/** ดึงชื่อ-นามสกุลพนักงาน */
function getEmployeeFullName(row: DailyAttendanceRow): string {
  const emp = row.employee;
  return emp ? `${emp.first_name} ${emp.last_name}` : "-";
}

// ============================================================
// Inline Cell Components
// ============================================================

/** Status segmented control — visually obvious toggle group */
function StatusButtonGroup({
  value,
  onChange,
}: {
  value: string | null;
  onChange: (val: string) => void;
}) {
  const dotColors: Record<string, string> = {
    present: "bg-emerald-500",
    absent: "bg-red-500",
    leave: "bg-amber-500",
  };

  return (
    <div className="flex items-center justify-center">
      <div className="inline-flex items-center gap-0.5 rounded-lg bg-muted/80 p-0.5">
        {STATUS_OPTIONS.map((opt) => {
          const isActive = value === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onChange(opt.value)}
              className={`relative inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-all ${
                isActive
                  ? "bg-background text-foreground shadow-sm ring-1 ring-border/50"
                  : "text-muted-foreground hover:text-foreground hover:bg-background/50"
              }`}
            >
              <span
                className={`inline-block h-2 w-2 rounded-full ${
                  isActive ? dotColors[opt.value] : "bg-muted-foreground/30"
                }`}
              />
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** Inline Input สำหรับ note (save on blur) */
function InlineNoteInput({
  value: propValue,
  onSave,
}: {
  value: string;
  onSave: (val: string) => void;
}) {
  const [localValue, setLocalValue] = useState(propValue);

  // Sync local state when the prop value changes (e.g. date switch)
  useEffect(() => {
    setLocalValue(propValue);
  }, [propValue]);

  return (
    <div className="flex items-center justify-center">
      <Input
        className="h-8 text-xs"
        placeholder="หมายเหตุ..."
        value={localValue}
        onChange={(e) => setLocalValue(e.target.value)}
        onBlur={() => {
          if (localValue !== propValue) onSave(localValue);
        }}
      />
    </div>
  );
}

// ============================================================
// Column Definitions
// ============================================================

interface ColumnActions {
  onStatusChange: (row: DailyAttendanceRow, status: string) => void;
  onNoteChange: (row: DailyAttendanceRow, note: string) => void;
  onReplacementChange: (
    row: DailyAttendanceRow,
    employeeId: string | null,
  ) => void;
  onViewLeave?: (row: DailyAttendanceRow) => void;
  employeeOptions: ComboboxOption[];
}

export function getDailyAttendanceColumns({
  onStatusChange,
  onNoteChange,
  onReplacementChange,
  onViewLeave,
  employeeOptions,
}: ColumnActions): ColumnDef<DailyAttendanceRow>[] {
  return [
    {
      id: "index",
      header: "#",
      meta: { width: "5%" },
      cell: ({ row }) => (
        <div className="flex items-center justify-center">
          <span className="text-muted-foreground">{row.index + 1}</span>
        </div>
      ),
    },
    {
      id: "employee",
      accessorFn: (row) => getEmployeeFullName(row),
      header: "พนักงาน",
      cell: ({ row }) => {
        const name = getEmployeeFullName(row.original);
        return name === "-" ? (
          <span className="text-muted-foreground">-</span>
        ) : (
          <span className="font-medium">{name}</span>
        );
      },
    },
    {
      id: "work_assignment",
      header: "สถานที่",
      meta: { width: "15%" },
      cell: ({ row }) => (
        <span className="text-muted-foreground">
          {row.original.work_assignment?.property?.project_name ?? "-"}
        </span>
      ),
    },
    {
      id: "status",
      header: "สถานะ",
      meta: { width: "12%" },
      cell: ({ row }) => {
        if (isLeaveLinked(row.original)) {
          return (
            <div className="flex items-center justify-center">
              <Badge
                variant="secondary"
                className="text-[11px] gap-1 cursor-pointer hover:bg-secondary/80 transition-colors"
                onClick={() => onViewLeave?.(row.original)}
              >
                🏷️ ลา (จากใบลา)
              </Badge>
            </div>
          );
        }
        return (
          <StatusButtonGroup
            value={row.original.status}
            onChange={(val) => onStatusChange(row.original, val)}
          />
        );
      },
    },
    {
      id: "replacement",
      header: "พนักงานทดแทน",
      meta: { width: "18%" },
      cell: ({ row }) => {
        const item = row.original;
        const isAbsent = item.status === "absent" || item.status === "leave";

        if (!isAbsent) {
          return (
            <div className="flex items-center justify-center">
              <span className="text-muted-foreground text-xs">-</span>
            </div>
          );
        }

        return (
          <ComboboxSelect
            options={employeeOptions.filter(
              (e) => e.value !== item.employee_id,
            )}
            value={item.replacement_employee_id ?? ""}
            onValueChange={(val) => onReplacementChange(item, val || null)}
            placeholder="— เลือกคนทดแทน —"
          />
        );
      },
    },
    {
      id: "note",
      header: "หมายเหตุ",
      meta: { width: "15%" },
      cell: ({ row }) => (
        <InlineNoteInput
          value={row.original.note ?? ""}
          onSave={(val) => onNoteChange(row.original, val)}
        />
      ),
    },
  ];
}
