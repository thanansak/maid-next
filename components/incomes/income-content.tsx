"use client";

import { useState, useMemo, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ContentCard } from "@/components/shared/content-card";
import { DataTable } from "@/components/shared/data-table";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { PageHeader } from "@/components/shared/page-header";
import { ComboboxSelect } from "@/components/shared/combobox-select";
import { DateRangePicker } from "@/components/shared/date-range-picker";
import { getIncomeColumns } from "@/components/incomes/income-columns";
import { IncomeFormDialog } from "@/components/incomes/income-form-dialog";
import { incomeService } from "@/services/income";
import { incomeExpenseCategoryService } from "@/services/income-expense-category";
import { customerService } from "@/services/customer";
import { useCrud } from "@/hooks/use-crud";
import { usePermission } from "@/hooks/use-permission";
import type { IncomeData, IncomeFormData } from "@/types/income";
import type { IncomeExpenseCategoryData } from "@/types/income-expense-category";
import type { CustomerData } from "@/types/customer";
import type { PageContentProps } from "@/types/shared";

// ============================================================
// Income Content (Client Component)
// ============================================================

export function IncomeContent({ title, description }: PageContentProps) {
  const { can } = usePermission();
  const {
    items: incomes,
    isLoading,
    dialogOpen,
    setDialogOpen,
    editing,
    handleCreate,
    handleEdit,
    handleSubmit,
    deleteTarget,
    handleDeleteClick,
    clearDeleteTarget,
    handleDeleteConfirm,
  } = useCrud<IncomeData, IncomeFormData>({ service: incomeService });

  // ── Filter state ──
  const [searchText, setSearchText] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [filterCustomer, setFilterCustomer] = useState("");
  const [filterDateFrom, setFilterDateFrom] = useState("");
  const [filterDateTo, setFilterDateTo] = useState("");

  // ── Dropdown options ──
  const [categoryOptions, setCategoryOptions] = useState<{ value: string; label: string }[]>([]);
  const [customerOptions, setCustomerOptions] = useState<{ value: string; label: string }[]>([]);

  useEffect(() => {
    incomeExpenseCategoryService.getAll().then((res) => {
      const data = res.data as IncomeExpenseCategoryData[];
      setCategoryOptions(
        data
          .filter((c) => c.type === "income" && c.publish)
          .map((c) => ({ value: c.id, label: c.title }))
      );
    });
    customerService.getAll().then((res) => {
      const data = res.data as CustomerData[];
      setCustomerOptions(data.map((c) => ({ value: c.id, label: `${c.first_name} ${c.last_name}` })));
    });
  }, []);

  const hasActiveFilters = searchText || filterCategory || filterCustomer || filterDateFrom || filterDateTo;

  const clearFilters = () => {
    setSearchText("");
    setFilterCategory("");
    setFilterCustomer("");
    setFilterDateFrom("");
    setFilterDateTo("");
  };

  // ── Filtered data ──
  const filteredIncomes = useMemo(() => {
    return incomes.filter((income) => {
      // Text search
      if (searchText) {
        const q = searchText.toLowerCase();
        const match =
          income.title.toLowerCase().includes(q) ||
          income.note?.toLowerCase().includes(q) ||
          income.category?.title?.toLowerCase().includes(q) ||
          income.customer?.first_name?.toLowerCase().includes(q);
        if (!match) return false;
      }

      // Category filter
      if (filterCategory && income.income_expenses_category_id !== filterCategory) return false;

      // Customer filter
      if (filterCustomer && income.customer_id !== filterCustomer) return false;

      // Date range
      if (filterDateFrom && income.date < filterDateFrom) return false;
      if (filterDateTo && income.date > filterDateTo) return false;

      return true;
    });
  }, [incomes, searchText, filterCategory, filterCustomer, filterDateFrom, filterDateTo]);

  const columns = getIncomeColumns({
    onEdit: handleEdit,
    onDelete: handleDeleteClick,
  });

  return (
    <div className="space-y-6">
      <PageHeader title={title} description={description}>
        {can("incomes.create") && (
          <Button onClick={handleCreate}>เพิ่มข้อมูล</Button>
        )}
      </PageHeader>

      {/* ── Advanced Filters ── */}
      <ContentCard>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">
              ค้นหารายรับ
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
            options={categoryOptions}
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
          <DateRangePicker
            label="ช่วงวันที่"
            valueFrom={filterDateFrom}
            valueTo={filterDateTo}
            onChange={(from, to) => {
              setFilterDateFrom(from ?? "");
              setFilterDateTo(to ?? "");
            }}
            placeholder="เลือกช่วงวันที่"
          />
        </div>

        {hasActiveFilters && (
          <div className="flex items-center justify-between">
            <p className="text-xs text-muted-foreground">
              แสดง {filteredIncomes.length} จาก {incomes.length} รายการ
            </p>
            <button
              type="button"
              className="text-xs text-muted-foreground hover:text-foreground underline underline-offset-2 transition-colors"
              onClick={clearFilters}
            >
              ล้างตัวกรอง
            </button>
          </div>
        )}
      </ContentCard>

      <DataTable
        columns={columns}
        data={filteredIncomes}
        loading={isLoading}
      />

      <IncomeFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        income={editing}
        onSubmit={handleSubmit}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && clearDeleteTarget()}
        title="ลบรายรับ"
        description={`คุณต้องการลบ "${deleteTarget?.title}" ใช่หรือไม่? การกระทำนี้ไม่สามารถย้อนกลับได้`}
        confirmLabel="ลบ"
        variant="destructive"
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
}
