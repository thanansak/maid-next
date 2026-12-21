"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { ActionButtons } from "@/components/shared/action-buttons";
import { formatCurrency } from "@/lib/format";
import type { LeaveTypeData } from "@/types/leave-type";

// ============================================================
// Column Definitions
// ============================================================

interface ColumnActions {
  onEdit: (leaveType: LeaveTypeData) => void;
  onDelete: (leaveType: LeaveTypeData) => void;
  onPublish?: (leaveType: LeaveTypeData) => void;
  canEdit?: boolean;
}

export function getLeaveTypeColumns({
  onEdit,
  onDelete,
  onPublish,
  canEdit = false,
}: ColumnActions): ColumnDef<LeaveTypeData>[] {
  return [
    {
      accessorKey: "title",
      header: "ชื่อประเภทการลา",
    },
    {
      accessorKey: "total_days",
      header: "จำนวนวันตามสิทธิ์",
      meta: { width: "15%" },
      cell: ({ row }) => {
        const total = row.getValue("total_days") as number;
        return (
          <div className="flex items-center justify-center">
            <span>{total} วัน</span>
          </div>
        );
      },
    },
    {
      accessorKey: "amount_per_day",
      header: "จำนวนเงินต่อวัน",
      meta: { width: "15%" },
      cell: ({ row }) => {
        const amount = row.getValue("amount_per_day") as number;
        return (
          <div className="flex items-center justify-end">
            <span>{formatCurrency(amount)}</span>
          </div>
        );
      },
    },
    {
      accessorKey: "publish",
      header: "สถานะ",
      meta: { width: "15%" },
      cell: ({ row }) => {
        const publish = row.getValue("publish") as boolean;

        if (canEdit && onPublish) {
          return (
            <div className="flex items-center justify-center gap-2">
              <Switch
                checked={publish}
                onCheckedChange={() => onPublish(row.original)}
              />
            </div>
          );
        }

        return (
          <div className="flex items-center justify-center gap-2">
            <Badge variant={publish ? "default" : "destructive"}>
              {publish ? "ใช้งาน" : "ไม่ใช้งาน"}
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
          onEdit={onEdit}
          onDelete={onDelete}
          editPermission="leave_types.edit"
          deletePermission="leave_types.delete"
        />
      ),
    },
  ];
}
