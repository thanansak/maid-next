"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { ActionButtons } from "@/components/shared/action-buttons";
import { User } from "lucide-react";
import type { EmployeeData } from "@/types/employee";

// ============================================================
// Types
// ============================================================

interface ColumnActions {
  onView?: (employee: EmployeeData) => void;
  onEdit: (employee: EmployeeData) => void;
  onDelete: (employee: EmployeeData) => void;
  onPublish?: (employee: EmployeeData) => void;
  canEdit?: boolean;
  /** Map of type value → label (e.g. { permanent: "พนักงานประจำ" }) */
  typeLabelMap?: Record<string, string>;
}

// ============================================================
// Column Definitions
// ============================================================

export function getEmployeeColumns({
  onView,
  onEdit,
  onDelete,
  onPublish,
  canEdit = false,
  typeLabelMap = {},
}: ColumnActions): ColumnDef<EmployeeData>[] {
  return [
    // ── Avatar ──
    {
      id: "avatar",
      header: "รูป",
      meta: { width: "60px" },
      cell: ({ row }) => {
        const url = row.original.avatar_url;
        return (
          <div className="flex items-center justify-center">
            {url ? (
              <img
                src={url}
                alt={row.original.first_name}
                className="w-8 h-8 object-cover rounded"
              />
            ) : (
              <div className="w-8 h-8 rounded bg-muted flex items-center justify-center">
                <User className="w-4 h-4 text-muted-foreground" />
              </div>
            )}
          </div>
        );
      },
    },

    // ── Name ──
    {
      id: "name",
      accessorFn: (row) => `${row.first_name} ${row.last_name} ${row.nickname ?? ""}`,
      header: "ชื่อ-นามสกุล",
      cell: ({ row }) => (
        <div>
          <p className="font-medium">
            {row.original.first_name} {row.original.last_name}
          </p>
          {row.original.nickname && (
            <p className="text-xs text-muted-foreground">
              ({row.original.nickname})
            </p>
          )}
        </div>
      ),
    },

    // ── Work Location ──
    {
      id: "work_location",
      accessorFn: (row) => row.work_location ?? "",
      header: "สถานที่ปฏิบัติงาน",
      cell: ({ row }) => (
        <span className="text-sm">
          {row.original.work_location ?? <span className="text-muted-foreground">-</span>}
        </span>
      ),
    },

    // ── Phone ──
    {
      accessorKey: "phone_number",
      header: "เบอร์โทร",
      meta: { width: "12%" },
    },

    // ── Type badge ──
    {
      accessorKey: "type",
      header: "ประเภท",
      meta: { width: "14%" },
      cell: ({ row }) => (
        <div className="flex items-center justify-center">
          <Badge variant="outline">
            {typeLabelMap[row.original.type] ?? row.original.type}
          </Badge>
        </div>
      ),
    },

    // ── Publish toggle ──
    {
      accessorKey: "publish",
      header: "สถานะ",
      meta: { width: "10%" },
      cell: ({ row }) => {
        const isPublished = row.getValue("publish") as boolean;

        if (canEdit && onPublish) {
          return (
            <div className="flex items-center justify-center">
              <Switch
                checked={isPublished}
                onCheckedChange={() => onPublish(row.original)}
              />
            </div>
          );
        }

        return (
          <div className="flex items-center justify-center">
            <Badge variant={isPublished ? "default" : "destructive"}>
              {isPublished ? "เผยแพร่" : "ไม่เผยแพร่"}
            </Badge>
          </div>
        );
      },
    },

    // ── Actions ──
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
          editPermission="employees.edit"
          deletePermission="employees.delete"
        />
      ),
    },
  ];
}
