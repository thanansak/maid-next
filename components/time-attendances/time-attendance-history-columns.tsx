"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import type { AttendanceHistoryRow } from "@/types/time-attendance";

// ============================================================
// Constants
// ============================================================

const STATUS_MAP: Record<
  string,
  { label: string; variant: "default" | "destructive" | "secondary" }
> = {
  present: { label: "มา", variant: "default" },
  absent: { label: "ไม่มา", variant: "destructive" },
  leave: { label: "ลา", variant: "secondary" },
};

// ============================================================
// Column Definitions
// ============================================================

export function getAttendanceHistoryColumns(): ColumnDef<AttendanceHistoryRow>[] {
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
      id: "date",
      accessorKey: "date",
      header: "วันที่",
      meta: { width: "14%" },
      cell: ({ row }) => {
        const d = new Date(row.original.date);
        return (
          <span className="text-sm">
            {d.toLocaleDateString("th-TH", {
              weekday: "short",
              day: "numeric",
              month: "short",
              year: "numeric",
            })}
          </span>
        );
      },
    },
    {
      id: "employee",
      header: "พนักงาน",
      cell: ({ row }) => {
        const emp = row.original.employee;
        if (!emp) return <span className="text-muted-foreground">-</span>;
        return (
          <span className="font-medium">
            {emp.first_name} {emp.last_name}
          </span>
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
      meta: { width: "10%" },
      cell: ({ row }) => {
        const s = STATUS_MAP[row.original.status];
        if (!s) return <span className="text-muted-foreground">-</span>;
        return (
          <div className="flex items-center justify-center">
            <Badge variant={s.variant} className="text-[11px]">
              {s.label}
            </Badge>
          </div>
        );
      },
    },
    {
      id: "type",
      header: "ประเภท",
      meta: { width: "10%" },
      cell: ({ row }) => (
        <div className="flex items-center justify-center">
          <Badge
            variant="outline"
            className="text-[11px]"
          >
            {row.original.type === "permanent" ? "ประจำ" : "ทดแทน"}
          </Badge>
        </div>
      ),
    },
    {
      id: "replacement",
      header: "พนักงานทดแทน",
      meta: { width: "15%" },
      cell: ({ row }) => {
        const rep = row.original.replacement_employee;
        if (!rep) return <span className="text-muted-foreground text-xs">-</span>;
        return (
          <span className="text-sm">
            {rep.first_name} {rep.last_name}
          </span>
        );
      },
    },
    {
      id: "note",
      header: "หมายเหตุ",
      meta: { width: "15%" },
      cell: ({ row }) => (
        <span className="text-sm text-muted-foreground">
          {row.original.note || "-"}
        </span>
      ),
    },
  ];
}
