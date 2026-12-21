"use client";

import { ColumnDef } from "@tanstack/react-table";
import { ActionButtons } from "@/components/shared/action-buttons";
import { formatThaiDate, formatCurrency } from "@/lib/format";
import type { EmployeeSalaryData } from "@/types/employee-salary";

// ============================================================
// Column Definitions
// ============================================================

interface SalaryColumnActions {
  onEdit: (salary: EmployeeSalaryData) => void;
  onDelete: (salary: EmployeeSalaryData) => void;
}

export function getSalaryColumns({
  onEdit,
  onDelete,
}: SalaryColumnActions): ColumnDef<EmployeeSalaryData>[] {
  return [
    {
      id: "index",
      header: "#",
      meta: { width: "6%" },
      cell: ({ row }) => (
        <div className="text-center text-muted-foreground">{row.index + 1}</div>
      ),
    },
    {
      accessorKey: "date",
      header: "วันที่ปรับ",
      cell: ({ row }) => (
        <div className="text-center">{formatThaiDate(row.original.date)}</div>
      ),
    },
    {
      accessorKey: "amount",
      meta: { width: "15%" },
      header: () => <div className="text-center">จำนวนเงิน</div>,
      cell: ({ row }) => (
        <div className="text-right font-medium">
          {formatCurrency(row.original.amount)}
        </div>
      ),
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
        />
      ),
    },
  ];
}
