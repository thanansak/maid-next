"use client";

import { useState, useMemo, useEffect } from "react";
import { toast } from "sonner";
import { StaggerFadeIn } from "@/components/shared/stagger-fade-in";
import { Download } from "lucide-react";
import { Input } from "@/components/ui/input";
import { ContentCard } from "@/components/shared/content-card";
import { DataTable } from "@/components/shared/data-table";
import { ComboboxSelect } from "@/components/shared/combobox-select";
import { DateRangePicker } from "@/components/shared/date-range-picker";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatCurrency } from "@/lib/format";
import { incomeExpenseCategoryService } from "@/services/income-expense-category";
import { customerService } from "@/services/customer";
import { financialReportService } from "@/services/financial-report";
import { ColumnDef } from "@tanstack/react-table";
import type { IncomeData } from "@/types/income";
import type { ExpenseData } from "@/types/expense";
import type { IncomeExpenseCategoryData } from "@/types/income-expense-category";
import type { CustomerData } from "@/types/customer";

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

// ============================================================
// Component
// ============================================================

interface FinancialReportLedgerTabProps {
  incomes: IncomeData[];
  expenses: ExpenseData[];
  year: number;
}

export function FinancialReportLedgerTab({ incomes, expenses, year }: FinancialReportLedgerTabProps) {
  const [viewType, setViewType] = useState<"income" | "expense">("income");
  const [isExporting, setIsExporting] = useState(false);

  // Filter state
  const [searchText, setSearchText] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [filterCustomer, setFilterCustomer] = useState("");
  const [filterDateFrom, setFilterDateFrom] = useState("");
  const [filterDateTo, setFilterDateTo] = useState("");

  // Dropdown options
  const [categoryOptions, setCategoryOptions] = useState<
    { value: string; label: string; type: string }[]
  >([]);
  const [customerOptions, setCustomerOptions] = useState<
    { value: string; label: string }[]
  >([]);

  useEffect(() => {
    incomeExpenseCategoryService.getAll().then((res) => {
      const data = res.data as IncomeExpenseCategoryData[];
      setCategoryOptions(
        data
          .filter((c) => c.publish)
          .map((c) => ({ value: c.id, label: c.title, type: c.type }))
      );
    });
    customerService.getAll().then((res) => {
      const data = res.data as CustomerData[];
      setCustomerOptions(
        data.map((c) => ({
          value: c.id,
          label: `${c.first_name} ${c.last_name}`,
        }))
      );
    });
  }, []);

  // Filter options based on viewType
  const currentCategoryOptions = useMemo(
    () => categoryOptions.filter((c) => c.type === viewType),
    [categoryOptions, viewType]
  );

  const clearFilters = () => {
    setSearchText("");
    setFilterCategory("");
    setFilterCustomer("");
    setFilterDateFrom("");
    setFilterDateTo("");
  };

  // Reset category filter when switching viewType
  useEffect(() => {
    setFilterCategory("");
  }, [viewType]);

  const activeData = viewType === "income" ? incomes : expenses;

  // Render Table Columns
  const columns = useMemo<ColumnDef<any>[]>(
    () => [
      {
        accessorKey: "date",
        header: "วันที่",
        meta: { width: "12%" },
        cell: ({ row }) => (
          <div className="flex items-center justify-center text-muted-foreground whitespace-nowrap">
            {formatThaiDate(row.getValue("date"))}
          </div>
        ),
      },
      {
        accessorKey: "title",
        header: "ชื่อรายการ",
        cell: ({ row }) => (
          <span className="font-medium">{row.getValue("title")}</span>
        ),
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
          return cust ? (
            `${cust.first_name} ${cust.last_name}`
          ) : (
            <span className="text-muted-foreground">-</span>
          );
        },
      },
      {
        accessorKey: "amount",
        header: "ยอดสุทธิ",
        meta: { width: "15%" },
        cell: ({ row }) => {
          const val = row.original.net_total ?? row.getValue("amount");
          const isIncome = viewType === "income";
          return (
            <div className="flex items-center justify-end">
              <span
                className={`font-semibold ${
                  isIncome
                    ? "text-emerald-600 dark:text-emerald-400"
                    : "text-rose-600 dark:text-rose-400"
                }`}
              >
                {isIncome ? "+" : "-"}฿{formatCurrency(val)}
              </span>
            </div>
          );
        },
      },
    ],
    [viewType]
  );

  const filteredData = useMemo(() => {
    return activeData.filter((item) => {
      if (searchText) {
        const q = searchText.toLowerCase();
        const match =
          item.title.toLowerCase().includes(q) ||
          item.note?.toLowerCase().includes(q) ||
          item.category?.title?.toLowerCase().includes(q) ||
          item.customer?.first_name?.toLowerCase().includes(q);
        if (!match) return false;
      }
      if (filterCategory && item.income_expenses_category_id !== filterCategory)
        return false;
      if (filterCustomer && item.customer_id !== filterCustomer) return false;
      if (filterDateFrom && item.date < filterDateFrom) return false;
      if (filterDateTo && item.date > filterDateTo) return false;
      return true;
    });
  }, [
    activeData,
    searchText,
    filterCategory,
    filterCustomer,
    filterDateFrom,
    filterDateTo,
  ]);

  const hasActiveFilters =
    searchText || filterCategory || filterCustomer || filterDateFrom || filterDateTo;

  const totalFilteredAmount = useMemo(() => {
    return filteredData.reduce(
      (sum, item) => sum + (item.net_total ?? item.amount),
      0
    );
  }, [filteredData]);

  return (
    <StaggerFadeIn index={0} className="space-y-6">
      <ContentCard>
        {/* Toggle Header */}
        <div className="mb-6">
          <Tabs
            value={viewType}
            onValueChange={(v) => setViewType(v as "income" | "expense")}
            className="w-full sm:w-auto"
          >
            <TabsList className="grid w-full sm:w-[240px] grid-cols-2">
              <TabsTrigger value="income">รายรับ</TabsTrigger>
              <TabsTrigger value="expense">รายจ่าย</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {/* ── Filters ── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">
              ค้นหารายการ
            </label>
            <Input
              placeholder="ชื่อ, หมายเหตุ, หมวดหมู่, ลูกค้า..."
              className="h-9"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
            />
          </div>
          <ComboboxSelect
            label="หมวดหมู่"
            options={currentCategoryOptions}
            value={filterCategory}
            onValueChange={(v) => setFilterCategory(v ?? "")}
            placeholder="ทุกหมวดหมู่"
          />
          <ComboboxSelect
            label="ลูกค้า"
            options={customerOptions}
            value={filterCustomer}
            onValueChange={(v) => setFilterCustomer(v ?? "")}
            placeholder="ทุกลูกค้า"
          />
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">
              ช่วงวันที่
            </label>
            <DateRangePicker
              valueFrom={filterDateFrom}
              valueTo={filterDateTo}
              onChange={(from, to) => {
                setFilterDateFrom(from ?? "");
                setFilterDateTo(to ?? "");
              }}
              placeholder="เลือกช่วงวันที่"
            />
          </div>
        </div>

        {hasActiveFilters && (
          <div className="flex items-center justify-end mt-3">
            <button
              type="button"
              className="text-xs text-muted-foreground hover:text-foreground underline underline-offset-2 transition-colors"
              onClick={clearFilters}
            >
              ล้างตัวกรอง
            </button>
          </div>
        )}

        {/* ── Export + Summary Footer ── */}
        <div className="flex items-center justify-between mt-4 pt-4 border-t">
          <Button
            variant="outline"
            size="sm"
            disabled={isExporting}
            onClick={async () => {
              setIsExporting(true);
              try {
                await financialReportService.exportExcel({
                  year,
                  category_id: filterCategory || undefined,
                  customer_id: filterCustomer || undefined,
                  date_from: filterDateFrom || undefined,
                  date_to: filterDateTo || undefined,
                  search: searchText || undefined,
                });
                toast.success("ดาวน์โหลด Excel สำเร็จ");
              } catch {
                toast.error("ดาวน์โหลด Excel ไม่สำเร็จ");
              } finally {
                setIsExporting(false);
              }
            }}
          >
            <Download className="h-4 w-4" />
            {isExporting ? "กำลังดาวน์โหลด..." : "ส่งออก Excel"}
          </Button>
          <div className="flex items-baseline gap-2">
            <div className="flex items-center gap-1.5">
              <div
                className={`w-1.5 h-1.5 rounded-full ${
                  viewType === "income" ? "bg-emerald-500" : "bg-rose-500"
                } ${hasActiveFilters ? "animate-pulse" : "opacity-30"}`}
              />
              <span className="text-sm font-medium text-muted-foreground">
                ยอดรวมสุทธิ:
              </span>
            </div>
            <span
              className={`text-xl font-bold tracking-tight tabular-nums ${
                viewType === "income"
                  ? "text-emerald-600 dark:text-emerald-500"
                  : "text-rose-600 dark:text-rose-500"
              }`}
            >
              {viewType === "income" ? "+" : "-"}฿{formatCurrency(totalFilteredAmount)}
            </span>
          </div>
        </div>
      </ContentCard>

      {/* ── Table ── */}
      <div className="space-y-3">
        <DataTable columns={columns} data={filteredData} />
        <div className="flex justify-end px-2">
          <p className="text-sm text-muted-foreground">
            {hasActiveFilters 
              ? `แสดงข้อมูลที่ค้นหา: ${filteredData.length} จาก ${activeData.length} รายการ`
              : `รายการทั้งหมด: ${activeData.length} รายการ`}
          </p>
        </div>
      </div>
    </StaggerFadeIn>
  );
}
