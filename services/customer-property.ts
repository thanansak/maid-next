import api from "@/lib/axios";
import { createCrudService } from "@/lib/create-service";
import type { CustomerPropertyData, CustomerPropertyFormData } from "@/types/customer-property";

const baseService = createCrudService<CustomerPropertyData, CustomerPropertyFormData>("/api/customer-properties");

export const customerPropertyService = {
  ...baseService,
  update: (id: number | string, data: CustomerPropertyFormData) =>
    api.post<CustomerPropertyData>("/api/customer-properties", { ...data, id }),
};
