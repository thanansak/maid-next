"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { ActionButtons } from "@/components/shared/action-buttons";
import { formatThaiDate } from "@/lib/format";
import type { PublicHolidayData } from "@/types/public-holiday";

// ============================================================
// Types
// ============================================================

interface ColumnActions {
  onEdit: (item: PublicHolidayData) => void;
  onDelete: (item: PublicHolidayData) => void;
  onPublish?: (item: PublicHolidayData) => void;
  canEdit?: boolean;
}

// ============================================================
// Column Definitions
// ============================================================

export function getPublicHolidayColumns({
  onEdit,
  onDelete,
  onPublish,
  canEdit = false,
}: ColumnActions): ColumnDef<PublicHolidayData>[] {
  return [
    {
      accessorKey: "title",
      header: "ชื่อวันหยุด",
    },
    {
      accessorKey: "year",
      header: () => <div className="text-center">ปี</div>,
      meta: { width: "8%" },
      cell: ({ row }) => (
        <div className="text-center">{row.getValue("year")}</div>
      ),
    },
    {
      accessorKey: "start_date",
      header: () => <div className="text-center">วันที่เริ่ม</div>,
      meta: { width: "14%" },
      cell: ({ row }) => (
        <div className="text-center">
          {formatThaiDate(row.getValue("start_date"))}
        </div>
      ),
    },
    {
      accessorKey: "end_date",
      header: () => <div className="text-center">วันที่สิ้นสุด</div>,
      meta: { width: "14%" },
      cell: ({ row }) => (
        <div className="text-center">
          {formatThaiDate(row.getValue("end_date"))}
        </div>
      ),
    },
    {
      accessorKey: "total",
      header: () => <div className="text-center">จำนวนวัน</div>,
      meta: { width: "10%" },
      cell: ({ row }) => (
        <div className="text-center">{row.getValue("total")} วัน</div>
      ),
    },
    {
      accessorKey: "publish",
      header: () => <div className="text-center">สถานะ</div>,
      meta: { width: "10%" },
      cell: ({ row }) => {
        const publish = row.getValue("publish") as boolean;

        return (
          <div className="flex items-center justify-center">
            {canEdit && onPublish ? (
              <Switch
                checked={publish}
                onCheckedChange={() => onPublish(row.original)}
              />
            ) : (
              <Badge variant={publish ? "default" : "destructive"}>
                {publish ? "เผยแพร่" : "ไม่เผยแพร่"}
              </Badge>
            )}
          </div>
        );
      },
    },
    {
      id: "actions",
      header: () => <div className="text-center">จัดการ</div>,
      meta: { width: "10%" },
      cell: ({ row }) => (
        <ActionButtons
          item={row.original}
          onEdit={onEdit}
          onDelete={onDelete}
          editPermission="public_holidays.edit"
          deletePermission="public_holidays.delete"
        />
      ),
    },
  ];
}
