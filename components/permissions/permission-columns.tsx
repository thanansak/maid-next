"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { ActionButtons } from "@/components/shared/action-buttons";
import type { Permission } from "@/types/permission";

// ============================================================
// Column Definitions
// ============================================================

interface ColumnActions {
  onEdit: (permission: Permission) => void;
  onDelete: (permission: Permission) => void;
}

export function getPermissionColumns({
  onEdit,
  onDelete,
}: ColumnActions): ColumnDef<Permission>[] {
  return [
    {
      accessorKey: "name",
      header: "ชื่อ Permission",
      cell: ({ row }) => (
        <code className="text-sm bg-muted px-1.5 py-0.5 rounded">
          {row.getValue("name")}
        </code>
      ),
    },
    {
      accessorKey: "description",
      header: "คำอธิบาย",
      cell: ({ row }) => (
        <span className="text-muted-foreground">
          {row.getValue("description") || "—"}
        </span>
      ),
    },
    {
      accessorKey: "group_label",
      header: "กลุ่ม",
      cell: ({ row }) => {
        const label = row.getValue("group_label") as string | null;
        return label ? (
          <Badge variant="secondary">{label}</Badge>
        ) : (
          <span className="text-muted-foreground">—</span>
        );
      },
    },
    {
      id: "actions",
      header: "จัดการ",
      cell: ({ row }) => (
        <ActionButtons
          item={row.original}
          onEdit={onEdit}
          onDelete={onDelete}
          editPermission="permissions.edit"
          deletePermission="permissions.delete"
        />
      ),
    },
  ];
}
