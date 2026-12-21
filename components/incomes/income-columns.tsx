"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { ActionButtons } from "@/components/shared/action-buttons";
import { formatCurrency } from "@/lib/format";
import type { IncomeData } from "@/types/income";

// ============================================================
// Helpers
// ============================================================

const thDateFmt = new Intl.DateTimeFormat("th-TH", {
  day: "numeric",
  month: "short",
  year: "numeric",
  calendar: "gregory",
});

function formatThaiDate(dateStr?: string | null): string {
  if (!dateStr) return "-";
  const d = new Date(dateStr);
  return isNaN(d.getTime()) ? dateStr : thDateFmt.format(d);
}

function formatPrice(value?: number | null): string {
  if (value == null) return "-";
  return formatCurrency(value);
}

// ============================================================
// Column Definitions
// ============================================================

interface ColumnActions {
  onEdit: (income: IncomeData) => void;
  onDelete: (income: IncomeData) => void;
}

export function getIncomeColumns({
  onEdit,
  onDelete,
}: ColumnActions): ColumnDef<IncomeData>[] {
  return [
    {
      accessorKey: "date",
      header: "วันที่",
      meta: { width: "12%" },
      cell: ({ row }) => (
        <div className="flex items-center justify-center">
          {formatThaiDate(row.getValue("date"))}
        </div>
      ),
    },
    {
      accessorKey: "title",
      header: "ชื่อรายรับ",
    },
    {
      id: "category",
      header: "หมวดหมู่",
      meta: { width: "15%" },
      cell: ({ row }) => {
        const cat = row.original.category;
        return (
          <div className="flex items-center justify-center">
            {cat ? (
              <Badge variant="outline">{cat.title}</Badge>
            ) : (
              <span className="text-muted-foreground">-</span>
            )}
          </div>
        );
      },
    },
    {
      id: "customer",
      header: "ลูกค้า",
      meta: { width: "15%" },
      cell: ({ row }) => {
        const cust = row.original.customer;
        return cust ? `${cust.first_name} ${cust.last_name}` : <span className="text-muted-foreground">-</span>;
      },
    },
    {
      accessorKey: "amount",
      header: "จำนวนเงิน",
      meta: { width: "12%" },
      cell: ({ row }) => (
        <div className="flex items-center justify-end">
          <span className="font-medium text-green-600 dark:text-green-400">
            {formatPrice(row.getValue("amount"))}
          </span>
        </div>
      ),
    },
    {
      accessorKey: "net_total",
      header: "ยอดสุทธิ",
      meta: { width: "12%" },
      cell: ({ row }) => {
        const val = row.getValue("net_total") as number | null;
        return (
          <div className="flex items-center justify-end">
            {val != null ? (
              <span className="font-semibold">{formatPrice(val)}</span>
            ) : (
              <span className="text-muted-foreground">-</span>
            )}
          </div>
        );
      },
    },
    {
      id: "actions",
      header: "จัดการ",
      meta: { width: "8%" },
      cell: ({ row }) => (
        <ActionButtons
          item={row.original}
          onEdit={onEdit}
          onDelete={onDelete}
          editPermission="incomes.edit"
          deletePermission="incomes.delete"
        />
      ),
    },
  ];
}
