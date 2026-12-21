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
import { getExpenseColumns } from "@/components/expenses/expense-columns";
import { ExpenseFormDialog } from "@/components/expenses/expense-form-dialog";
import { expenseService } from "@/services/expense";
import { incomeExpenseCategoryService } from "@/services/income-expense-category";
import { customerService } from "@/services/customer";
import { useCrud } from "@/hooks/use-crud";
import { usePermission } from "@/hooks/use-permission";
import type { ExpenseData, ExpenseFormData } from "@/types/expense";
import type { IncomeExpenseCategoryData } from "@/types/income-expense-category";
import type { CustomerData } from "@/types/customer";
import type { PageContentProps } from "@/types/shared";

// ============================================================
// Expense Content (Client Component)
// ============================================================

export function ExpenseContent({ title, description }: PageContentProps) {
  const { can } = usePermission();
  const {
    items: expenses,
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
  } = useCrud<ExpenseData, ExpenseFormData>({ service: expenseService });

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
          .filter((c) => c.type === "expense" && c.publish)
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
  const filteredExpenses = useMemo(() => {
    return expenses.filter((expense) => {
      // Text search
      if (searchText) {
        const q = searchText.toLowerCase();
        const match =
          expense.title.toLowerCase().includes(q) ||
          expense.note?.toLowerCase().includes(q) ||
          expense.category?.title?.toLowerCase().includes(q) ||
          expense.customer?.first_name?.toLowerCase().includes(q);
        if (!match) return false;
      }

      // Category filter
      if (filterCategory && expense.income_expenses_category_id !== filterCategory) return false;

      // Customer filter
      if (filterCustomer && expense.customer_id !== filterCustomer) return false;

      // Date range
      if (filterDateFrom && expense.date < filterDateFrom) return false;
      if (filterDateTo && expense.date > filterDateTo) return false;

      return true;
    });
  }, [expenses, searchText, filterCategory, filterCustomer, filterDateFrom, filterDateTo]);

  const columns = getExpenseColumns({
    onEdit: handleEdit,
    onDelete: handleDeleteClick,
  });

  return (
    <div className="space-y-6">
      <PageHeader title={title} description={description}>
        {can("expenses.create") && (
          <Button onClick={handleCreate}>เพิ่มข้อมูล</Button>
        )}
      </PageHeader>

      {/* ── Advanced Filters ── */}
      <ContentCard>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">
              ค้นหารายจ่าย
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
              แสดง {filteredExpenses.length} จาก {expenses.length} รายการ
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
        data={filteredExpenses}
        loading={isLoading}
      />

      <ExpenseFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        expense={editing}
        onSubmit={handleSubmit}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && clearDeleteTarget()}
        title="ลบรายจ่าย"
        description={`คุณต้องการลบ "${deleteTarget?.title}" ใช่หรือไม่? การกระทำนี้ไม่สามารถย้อนกลับได้`}
        confirmLabel="ลบ"
        variant="destructive"
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
}
