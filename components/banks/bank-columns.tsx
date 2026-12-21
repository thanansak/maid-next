"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { ActionButtons } from "@/components/shared/action-buttons";
import { LogoCell } from "@/components/shared/logo-cell";
import type { BankData } from "@/types/bank";

// ============================================================
// Column Definitions
// ============================================================

interface ColumnActions {
  onEdit: (bank: BankData) => void;
  onDelete: (bank: BankData) => void;
  onPublish?: (bank: BankData) => void;
  canEdit?: boolean;
}

export function getBankColumns({
  onEdit,
  onDelete,
  onPublish,
  canEdit = false,
}: ColumnActions): ColumnDef<BankData>[] {
  return [
    {
      id: "logo",
      header: "โลโก้",
      meta: { width: "60px" },
      cell: ({ row }) => (
        <LogoCell
          url={row.original.logo_url}
          alt={row.original.title_th}
          size="w-8 h-8"
        />
      ),
    },
    {
      accessorKey: "title_th",
      header: "ชื่อธนาคาร (ภาษาไทย)",
    },
    {
      accessorKey: "title_en",
      header: "ชื่อธนาคาร (ภาษาอังกฤษ)",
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
          editPermission="banks.edit"
          deletePermission="banks.delete"
        />
      ),
    },
  ];
}
