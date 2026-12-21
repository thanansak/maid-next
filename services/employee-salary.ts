import api from "@/lib/axios";
import type {
  EmployeeSalaryData,
  EmployeeSalaryFormData,
} from "@/types/employee-salary";

export const employeeSalaryService = {
  list: (employeeId: string) =>
    api.get<EmployeeSalaryData[]>(
      `/api/employees/${employeeId}/salaries`,
    ),

  create: (employeeId: string, data: EmployeeSalaryFormData) =>
    api.post<EmployeeSalaryData>(
      `/api/employees/${employeeId}/salaries`,
      data,
    ),

  update: (employeeId: string, salaryId: string, data: EmployeeSalaryFormData) =>
    api.patch<EmployeeSalaryData>(
      `/api/employees/${employeeId}/salaries/${salaryId}`,
      data,
    ),

  delete: (employeeId: string, salaryId: string) =>
    api.delete(`/api/employees/${employeeId}/salaries/${salaryId}`),
};
