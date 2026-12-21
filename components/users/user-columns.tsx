"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { ActionButtons } from "@/components/shared/action-buttons";
import type { UserData } from "@/types/user";

// ============================================================
// Column Definitions
// ============================================================

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

interface ColumnActions {
  onEdit: (user: UserData) => void;
  onDelete: (user: UserData) => void;
}

export function getUserColumns({
  onEdit,
  onDelete,
}: ColumnActions): ColumnDef<UserData>[] {
  return [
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
                alt={row.original.name}
                className="w-8 h-8 object-cover rounded"
              />
            ) : (
              <div className="w-8 h-8 rounded bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white text-xs font-medium">
                {getInitials(row.original.name)}
              </div>
            )}
          </div>
        );
      },
    },
    {
      accessorKey: "name",
      header: "ชื่อ",
      cell: ({ row }) => (
        <span className="font-medium">{row.getValue("name")}</span>
      ),
    },
    {
      accessorKey: "username",
      header: "Username",
      cell: ({ row }) => (
        <code className="text-sm bg-muted px-1.5 py-0.5 rounded">
          {row.getValue("username")}
        </code>
      ),
    },
    {
      accessorKey: "email",
      header: "Email",
      cell: ({ row }) => (
        <span className="text-muted-foreground">{row.getValue("email")}</span>
      ),
    },
    {
      accessorKey: "role",
      header: "บทบาท",
      cell: ({ row }) => {
        const role = row.getValue("role") as string;
        return (
          <div className="flex justify-center">
            <Badge variant="secondary">{role}</Badge>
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
          editPermission="users.edit"
          deletePermission="users.delete"
        />
      ),
    },
  ];
}
