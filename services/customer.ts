import api from "@/lib/axios";
import { createCrudService } from "@/lib/create-service";
import type { CustomerData, CustomerFormData } from "@/types/customer";

const baseService = createCrudService<CustomerData, CustomerFormData>("/api/customers");

export const customerService = {
  ...baseService,
  update: (id: number | string, data: CustomerFormData) =>
    api.post<CustomerData>("/api/customers", { ...data, id }),
};
