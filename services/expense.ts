import api from "@/lib/axios";
import { createCrudService } from "@/lib/create-service";
import type { ExpenseData, ExpenseFormData } from "@/types/expense";

const baseService = createCrudService<ExpenseData, ExpenseFormData>("/api/expenses");

export const expenseService = {
  ...baseService,
  // Override: store handles both create & update via findOrNew
  update: (id: number | string, data: ExpenseFormData) =>
    api.post<ExpenseData>("/api/expenses", { ...data, id }),
};
