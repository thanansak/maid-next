"use client";

import { CrudContent } from "@/components/shared/crud-content";
import { getIncomeExpenseCategoryColumns } from "@/components/income-expense-categories/income-expense-category-columns";
import { IncomeExpenseCategoryFormDialog } from "@/components/income-expense-categories/income-expense-category-form-dialog";
import { incomeExpenseCategoryService } from "@/services/income-expense-category";
import type {
  IncomeExpenseCategoryData,
  IncomeExpenseCategoryFormData,
} from "@/types/income-expense-category";
import type { PageContentProps } from "@/types/shared";

// ============================================================
// Income Expense Category Content (Client Component)
// ============================================================

export function IncomeExpenseCategoryContent({
  title,
  description,
}: PageContentProps) {
  return (
    <CrudContent<IncomeExpenseCategoryData, IncomeExpenseCategoryFormData>
      title={title}
      description={description}
      service={incomeExpenseCategoryService}
      permissionPrefix="income_expense_categories"
      getColumns={getIncomeExpenseCategoryColumns}
      renderFormDialog={(props) => (
        <IncomeExpenseCategoryFormDialog
          open={props.open}
          onOpenChange={props.onOpenChange}
          category={props.editing}
          onSubmit={props.onSubmit}
        />
      )}
      deleteTitle="ลบหมวดหมู่"
      getDeleteDescription={(c) => `คุณต้องการลบ "${c.title}" ใช่หรือไม่?`}
    />
  );
}
