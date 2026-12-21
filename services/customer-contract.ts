import api from "@/lib/axios";
import { createCrudService } from "@/lib/create-service";
import type { CustomerContractData, CustomerContractFormData } from "@/types/customer-contract";

const baseService = createCrudService<CustomerContractData, CustomerContractFormData>("/api/customer-contracts");

export const customerContractService = {
  ...baseService,
  update: (id: number | string, data: CustomerContractFormData) =>
    api.post<CustomerContractData>("/api/customer-contracts", { ...data, id }),
};
