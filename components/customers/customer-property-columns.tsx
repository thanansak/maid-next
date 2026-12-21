"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { ActionButtons } from "@/components/shared/action-buttons";
import { LogoCell } from "@/components/shared/logo-cell";
import type { CustomerPropertyData } from "@/types/customer-property";

// ============================================================
// Column Definitions
// ============================================================

interface ColumnActions {
  onEdit: (property: CustomerPropertyData) => void;
  onDelete: (property: CustomerPropertyData) => void;
  onPublish?: (property: CustomerPropertyData) => void;
  canEdit?: boolean;
  readOnly?: boolean;
}

/** สร้างที่อยู่แบบสั้นๆ จากข้อมูล */
function formatAddress(p: CustomerPropertyData): string {
  const parts = [p.house_no, p.village, p.building, p.sub_district, p.district, p.province]
    .filter(Boolean);
  return parts.length > 0 ? parts.join(" ") : "-";
}

export function getCustomerPropertyColumns({
  onEdit,
  onDelete,
  onPublish,
  canEdit = false,
  readOnly = false,
}: ColumnActions): ColumnDef<CustomerPropertyData>[] {
  const baseColumns: ColumnDef<CustomerPropertyData>[] = [
    {
      id: "logo",
      header: "โลโก้",
      meta: { width: "60px" },
      cell: ({ row }) => (
        <LogoCell url={row.original.logo_url} alt={row.original.project_name ?? "logo"} />
      ),
    },
    {
      accessorKey: "project_name",
      header: "ชื่อโครงการ",
      meta: { width: "20%" },
      cell: ({ row }) => row.original.project_name ?? "-",
    },
    {
      id: "address",
      header: "ที่อยู่",
      cell: ({ row }) => (
        <span className="text-sm">{formatAddress(row.original)}</span>
      ),
    },
    {
      accessorKey: "zip_code",
      header: "รหัสไปรษณีย์",
      meta: { width: "12%" },
      cell: ({ row }) => row.original.zip_code ?? "-",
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
  ];

  if (readOnly) return baseColumns;

  return [
    ...baseColumns,
    {
      id: "actions",
      header: "จัดการ",
      meta: { width: "10%" },
      cell: ({ row }) => (
        <ActionButtons
          item={row.original}
          onEdit={onEdit}
          onDelete={onDelete}
          editPermission="customer_properties.edit"
          deletePermission="customer_properties.delete"
        />
      ),
    },
  ];
}
