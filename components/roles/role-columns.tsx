"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { ActionButtons } from "@/components/shared/action-buttons";
import type { Role } from "@/types/role";

// ============================================================
// Column Definitions
// ============================================================

interface ColumnActions {
  onEdit: (role: Role) => void;
  onDelete: (role: Role) => void;
}

export function getRoleColumns({
  onEdit,
  onDelete,
}: ColumnActions): ColumnDef<Role>[] {
  return [
    {
      accessorKey: "name",
      header: "ชื่อบทบาท",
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
      accessorKey: "permissions",
      header: "สิทธิ์",
      cell: ({ row }) => {
        const permissions = row.getValue("permissions") as string[];
        return (
          <div className="flex justify-center gap-1">
            <Badge variant="secondary">{permissions.length} สิทธิ์</Badge>
          </div>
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
          editPermission="roles.edit"
          deletePermission="roles.delete"
        />
      ),
    },
  ];
}
