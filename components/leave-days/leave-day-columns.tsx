"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { ActionButtons } from "@/components/shared/action-buttons";
import { formatThaiDate } from "@/lib/format";
import type { LeaveDayData } from "@/types/leave-day";

// ============================================================
// Column Definitions
// ============================================================

interface ColumnActions {
  onEdit: (leaveDay: LeaveDayData) => void;
  onDelete: (leaveDay: LeaveDayData) => void;
  onView: (leaveDay: LeaveDayData) => void;
  employeeMap: Record<string, string>;
  leaveTypeMap: Record<string, string>;
}

export function getLeaveDayColumns({
  onEdit,
  onDelete,
  onView,
  employeeMap,
  leaveTypeMap,
}: ColumnActions): ColumnDef<LeaveDayData>[] {
  return [
    {
      id: "employee",
      accessorFn: (row) => employeeMap[row.employee_id] ?? "-",
      header: "พนักงาน",
      cell: ({ getValue }) => (
        <span className="font-medium">{getValue() as string}</span>
      ),
    },
    {
      id: "leave_type",
      accessorFn: (row) => leaveTypeMap[row.leave_type_id] ?? "-",
      header: "ประเภทการลา",
      meta: { width: "16%" },
      cell: ({ getValue }) => (
        <span className="text-muted-foreground">{getValue() as string}</span>
      ),
    },
    {
      accessorKey: "start_date",
      header: "วันเริ่ม",
      meta: { width: "14%" },
      cell: ({ row }) => (
        <div className="flex items-center justify-center">
          {formatThaiDate(row.getValue("start_date"))}
        </div>
      ),
    },
    {
      accessorKey: "end_date",
      header: "วันสิ้นสุด",
      meta: { width: "14%" },
      cell: ({ row }) => (
        <div className="flex items-center justify-center">
          {formatThaiDate(row.getValue("end_date"))}
        </div>
      ),
    },
    {
      accessorKey: "total",
      header: "จำนวนวัน",
      meta: { width: "10%" },
      cell: ({ row }) => {
        const total = row.getValue("total") as number;
        return (
          <div className="flex items-center justify-center">
            <span>{total} วัน</span>
          </div>
        );
      },
    },
    {
      accessorKey: "status",
      header: "สถานะ",
      meta: { width: "12%" },
      cell: ({ row }) => {
        const status = row.getValue("status") as string;
        return (
          <div className="flex items-center justify-center">
            <Badge variant={status === "approved" ? "default" : "destructive"}>
              {status === "approved" ? "อนุมัติ" : "ไม่อนุมัติ"}
            </Badge>
          </div>
        );
      },
    },
    {
      id: "actions",
      header: "จัดการ",
      meta: { width: "10%" },
      cell: ({ row }) => (
        <ActionButtons
          item={row.original}
          onView={onView}
          onEdit={onEdit}
          onDelete={onDelete}
          viewPermission="leave_days.view"
          editPermission="leave_days.edit"
          deletePermission="leave_days.delete"
        />
      ),
    },
  ];
}
