import api from "@/lib/axios";
import { createCrudService } from "@/lib/create-service";
import type { EmployeeData, EmployeeFormData } from "@/types/employee";

const baseService = createCrudService<EmployeeData, EmployeeFormData>("/api/employees");

export const employeeService = {
  ...baseService,
  // Override: store handles both create & update via findOrNew
  update: (id: number | string, data: EmployeeFormData) =>
    api.post<EmployeeData>("/api/employees", { ...data, id }),
  // Get a single employee by ID (for edit page)
  getOne: (id: string) => api.get<EmployeeData>(`/api/employees/${id}`),
};
