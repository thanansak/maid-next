import api from "@/lib/axios";
import { createCrudService } from "@/lib/create-service";
import type { IncomePaymentData, IncomePaymentFormData } from "@/types/income-payment";

const baseService = createCrudService<IncomePaymentData, IncomePaymentFormData>("/api/income-payments");

export const incomePaymentService = {
  ...baseService,
  // Override: store handles both create & update via findOrNew
  update: (id: number | string, data: IncomePaymentFormData) =>
    api.post<IncomePaymentData>("/api/income-payments", { ...data, id }),
};
