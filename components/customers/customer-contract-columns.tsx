"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { ActionButtons } from "@/components/shared/action-buttons";
import { formatThaiDate } from "@/lib/format";
import type { CustomerContractData } from "@/types/customer-contract";

// ============================================================
// Column Definitions
// ============================================================

interface ColumnActions {
  onEdit:    (contract: CustomerContractData) => void;
  onDelete:  (contract: CustomerContractData) => void;
  onPublish?: (contract: CustomerContractData) => void;
  canEdit?:  boolean;
  propertyMap?: Record<string, string>;
}

export function getCustomerContractColumns({
  onEdit,
  onDelete,
  onPublish,
  canEdit = false,
  propertyMap = {},
}: ColumnActions): ColumnDef<CustomerContractData>[] {
  return [
    {
      id: "contract_file",
      header: "ไฟล์สัญญา",
      meta: { width: "90px" },
      cell: ({ row }) => {
        const url = row.original.contract_url;
        return url ? (
          <a
            href={url}
            target="_blank"
            rel="noreferrer"
            className="text-sm text-primary underline underline-offset-2 hover:opacity-80 whitespace-nowrap"
          >
            ดูสัญญา
          </a>
        ) : (
          <span className="text-xs text-muted-foreground">—</span>
        );
      },
    },
    {
      accessorKey: "code",
      header: "รหัสสัญญา",
      meta: { width: "12%" },
    },
    {
      accessorKey: "title",
      header: "ชื่อโครงการ",
      meta: { width: "20%" },
      cell: ({ row }) => row.original.title ?? "-",
    },
    {
      accessorKey: "property_id",
      header: "สถานที่",
      meta: { width: "16%" },
      cell: ({ row }) => propertyMap[row.original.property_id] ?? "-",
    },
    {
      id: "start_date",
      header: "วันที่เริ่ม",
      meta: { width: "12%" },
      cell: ({ row }) => (
        <div className="flex items-center justify-center">
          {formatThaiDate(row.original.start_date)}
        </div>
      ),
    },
    {
      id: "end_date",
      header: "วันที่สิ้นสุด",
      meta: { width: "12%" },
      cell: ({ row }) => (
        <div className="flex items-center justify-center">
          {formatThaiDate(row.original.end_date)}
        </div>
      ),
    },
    {
      accessorKey: "renewal",
      header: "รอบสัญญา",
      meta: { width: "9%" },
      cell: ({ row }) => (
        <div className="flex items-center justify-center">
          <span>รอบที่ {row.original.renewal}</span>
        </div>
      ),
    },
    {
      accessorKey: "publish",
      header: "สถานะ",
      meta: { width: "10%" },
      cell: ({ row }) => {
        const publish = row.getValue("publish") as boolean;
        if (canEdit && onPublish) {
          return (
            <div className="flex items-center justify-center">
              <Switch
                checked={publish}
                onCheckedChange={() => onPublish(row.original)}
              />
            </div>
          );
        }
        return (
          <div className="flex items-center justify-center">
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
          editPermission="customer_contracts.edit"
          deletePermission="customer_contracts.delete"
        />
      ),
    },
  ];
}
