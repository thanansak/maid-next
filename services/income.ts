import api from "@/lib/axios";
import { createCrudService } from "@/lib/create-service";
import type { IncomeData, IncomeFormData } from "@/types/income";

const baseService = createCrudService<IncomeData, IncomeFormData>("/api/incomes");

export const incomeService = {
  ...baseService,
  // Override: store handles both create & update via findOrNew
  update: (id: number | string, data: IncomeFormData) =>
    api.post<IncomeData>("/api/incomes", { ...data, id }),
};
