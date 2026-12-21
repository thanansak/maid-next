"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { ActionButtons } from "@/components/shared/action-buttons";
import type { IncomeExpenseCategoryData } from "@/types/income-expense-category";

// ============================================================
// Constants
// ============================================================

const TYPE_LABELS: Record<string, { label: string; variant: "default" | "destructive" }> = {
  income:  { label: "รายรับ", variant: "default" },
  expense: { label: "รายจ่าย", variant: "destructive" },
};

// ============================================================
// Column Definitions
// ============================================================

interface ColumnActions {
  onEdit: (category: IncomeExpenseCategoryData) => void;
  onDelete: (category: IncomeExpenseCategoryData) => void;
  onPublish?: (category: IncomeExpenseCategoryData) => void;
  canEdit?: boolean;
}

export function getIncomeExpenseCategoryColumns({
  onEdit,
  onDelete,
  onPublish,
  canEdit = false,
}: ColumnActions): ColumnDef<IncomeExpenseCategoryData>[] {
  return [
    {
      accessorKey: "title",
      header: "ชื่อหมวดหมู่",
    },
    {
      accessorKey: "type",
      header: "ประเภท",
      meta: { width: "15%" },
      cell: ({ row }) => {
        const type = row.getValue("type") as string;
        const config = TYPE_LABELS[type] ?? { label: type, variant: "default" as const };
        return (
          <div className="flex items-center justify-center">
            <Badge variant={config.variant}>{config.label}</Badge>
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
          editPermission="income_expense_categories.edit"
          deletePermission="income_expense_categories.delete"
        />
      ),
    },
  ];
}
