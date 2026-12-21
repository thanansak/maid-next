import api from "@/lib/axios";
import { createCrudService } from "@/lib/create-service";
import type { BankData, BankFormData } from "@/types/bank";

const baseService = createCrudService<BankData, BankFormData>("/api/banks");

export const bankService = {
  ...baseService,
  // Override: store handles both create & update via findOrNew
  // Send as JSON (logo is base64 string, not a file)
  update: (id: number | string, data: BankFormData) =>
    api.post<BankData>("/api/banks", { ...data, id }),
};
