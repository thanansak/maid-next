"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { ActionButtons } from "@/components/shared/action-buttons";
import type { GenderData } from "@/types/gender";

// ============================================================
// Column Definitions
// ============================================================

interface ColumnActions {
  onEdit: (gender: GenderData) => void;
  onDelete: (gender: GenderData) => void;
  onPublish?: (gender: GenderData) => void;
  canEdit?: boolean;
}

export function getGenderColumns({
  onEdit,
  onDelete,
  onPublish,
  canEdit = false,
}: ColumnActions): ColumnDef<GenderData>[] {
  return [
    {
      accessorKey: "title",
      header: "เพศ",
    },
    {
      accessorKey: "publish",
      header: "สถานะ",
      meta: { width: "10%" },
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
              {publish ? "เผยแพร่" : "ไม่เผยแพร่"}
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
          editPermission="genders.edit"
          deletePermission="genders.delete"
        />
      ),
    },
  ];
}
