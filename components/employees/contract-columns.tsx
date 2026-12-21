"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { ExternalLink } from "lucide-react";
import { ActionButtons } from "@/components/shared/action-buttons";
import { formatThaiDate, formatCurrency } from "@/lib/format";
import type { EmployeeContractData } from "@/types/employee-contract";

// ============================================================
// Constants
// ============================================================

const statusVariant: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  active: "default",
  waiting_renewal: "secondary",
  expire: "destructive",
  cancel: "outline",
};

const statusLabel: Record<string, string> = {
  active: "อยู่ระหว่างสัญญา",
  waiting_renewal: "รอต่อสัญญา",
  expire: "หมดสัญญา",
  cancel: "ยกเลิกสัญญา",
};

// ============================================================
// Column Definitions
// ============================================================

interface ContractColumnActions {
  onEdit: (contract: EmployeeContractData) => void;
  onDelete: (contract: EmployeeContractData) => void;
}

export function getContractColumns({
  onEdit,
  onDelete,
}: ContractColumnActions): ColumnDef<EmployeeContractData>[] {
  return [
    {
      accessorKey: "code",
      header: () => <div className="text-center">รหัส</div>,
      cell: ({ row }) => (
        <div className="text-center font-medium">{row.original.code}</div>
      ),
    },
    {
      id: "period",
      header: () => <div className="text-center">ระยะเวลา</div>,
      cell: ({ row }) => (
        <div className="text-center text-muted-foreground">
          {formatThaiDate(row.original.start_date)} — {formatThaiDate(row.original.end_date)}
        </div>
      ),
    },
    {
      accessorKey: "renewal",
      header: () => <div className="text-center">รอบ</div>,
      meta: { width: "8%" },
      cell: ({ row }) => (
        <div className="text-center">{row.original.renewal}</div>
      ),
    },
    {
      accessorKey: "amount",
      header: () => <div className="text-center">เงินเดือน</div>,
      meta: { width: "12%" },
      cell: ({ row }) => (
        <div className="text-right">{formatCurrency(row.original.amount)}</div>
      ),
    },
    {
      accessorKey: "status",
      header: () => <div className="text-center">สถานะ</div>,
      meta: { width: "14%" },
      cell: ({ row }) => (
        <div className="text-center">
          <Badge variant={statusVariant[row.original.status] ?? "outline"}>
            {statusLabel[row.original.status] ?? row.original.status}
          </Badge>
        </div>
      ),
    },
    {
      id: "file",
      header: () => <div className="text-center">ไฟล์</div>,
      meta: { width: "8%" },
      cell: ({ row }) => (
        <div className="text-center">
          {row.original.file_url ? (
            <a
              href={row.original.file_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-primary hover:underline"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              ดูไฟล์
            </a>
          ) : (
            <span className="text-muted-foreground">—</span>
          )}
        </div>
      ),
    },
    {
      id: "actions",
      header: () => <div className="text-center">จัดการ</div>,
      meta: { width: "10%" },
      cell: ({ row }) => (
        <ActionButtons
          item={row.original}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ),
    },
  ];
}
