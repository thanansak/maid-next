import api from "@/lib/axios";
import { createCrudService } from "@/lib/create-service";
import type { DeductionPaymentData, DeductionPaymentFormData } from "@/types/deduction-payment";

const baseService = createCrudService<DeductionPaymentData, DeductionPaymentFormData>("/api/deduction-payments");

export const deductionPaymentService = {
  ...baseService,
  // Override: store handles both create & update via findOrNew
  update: (id: number | string, data: DeductionPaymentFormData) =>
    api.post<DeductionPaymentData>("/api/deduction-payments", { ...data, id }),
};
