"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { ActionButtons } from "@/components/shared/action-buttons";
import { formatCurrency } from "@/lib/format";
import type { SocialSecurityContributionData } from "@/types/social-security-contribution";

// ============================================================
// Column Definitions
// ============================================================

interface ColumnActions {
  onEdit: (item: SocialSecurityContributionData) => void;
  onDelete: (item: SocialSecurityContributionData) => void;
  onPublish?: (item: SocialSecurityContributionData) => void;
  canEdit?: boolean;
}

export function getSocialSecurityContributionColumns({
  onEdit,
  onDelete,
  onPublish,
  canEdit = false,
}: ColumnActions): ColumnDef<SocialSecurityContributionData>[] {
  return [
    {
      id: "salary_range",
      header: "ช่วงเงินเดือน",
      cell: ({ row }) => {
        const { salary_start, salary_end } = row.original;
        return (
          <span className="font-medium">
            {formatCurrency(salary_start)} — {formatCurrency(salary_end)}
          </span>
        );
      },
    },
    {
      id: "type",
      header: "ประเภทคำนวณ",
      meta: { width: "15%" },
      cell: ({ row }) => (
        <div className="flex items-center justify-center">
          <Badge variant={row.original.type ? "default" : "secondary"}>
            {row.original.type ? "เปอร์เซ็นต์" : "กำหนดเอง"}
          </Badge>
        </div>
      ),
    },
    {
      id: "value",
      header: "ค่าที่ใช้คำนวณ",
      meta: { width: "15%" },
      cell: ({ row }) => {
        const { type, percentage, fixed_amount } = row.original;
        return (
          <div className="flex items-center justify-end">
            {type ? (
              <span>{percentage ?? 0}%</span>
            ) : (
              <span>{formatCurrency(fixed_amount ?? 0)}</span>
            )}
          </div>
        );
      },
    },
    {
      accessorKey: "publish",
      header: "สถานะ",
      meta: { width: "12%" },
      cell: ({ row }) => {
        const publish = row.original.publish;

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
          editPermission=""
          deletePermission=""
        />
      ),
    },
  ];
}
