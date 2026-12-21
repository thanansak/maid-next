import api from "@/lib/axios";
import { createCrudService } from "@/lib/create-service";
import type {
  IncomeExpenseCategoryData,
  IncomeExpenseCategoryFormData,
} from "@/types/income-expense-category";

const baseService = createCrudService<
  IncomeExpenseCategoryData,
  IncomeExpenseCategoryFormData
>("/api/income-expense-categories");

export const incomeExpenseCategoryService = {
  ...baseService,
  // Override: store handles both create & update via findOrNew
  update: (id: number | string, data: IncomeExpenseCategoryFormData) =>
    api.post<IncomeExpenseCategoryData>("/api/income-expense-categories", {
      ...data,
      id,
    }),
};
