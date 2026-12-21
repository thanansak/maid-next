"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { ActionButtons } from "@/components/shared/action-buttons";
import type { EducationLevelData } from "@/types/education-level";

// ============================================================
// Column Definitions
// ============================================================

interface ColumnActions {
  onEdit: (educationLevel: EducationLevelData) => void;
  onDelete: (educationLevel: EducationLevelData) => void;
  onPublish?: (educationLevel: EducationLevelData) => void;
  canEdit?: boolean;
}

export function getEducationLevelColumns({
  onEdit,
  onDelete,
  onPublish,
  canEdit = false,
}: ColumnActions): ColumnDef<EducationLevelData>[] {
  return [
    {
      accessorKey: "title",
      header: "ระดับการศึกษา",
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
          editPermission="education_levels.edit"
          deletePermission="education_levels.delete"
        />
      ),
    },
  ];
}
