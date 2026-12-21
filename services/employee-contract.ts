import api from "@/lib/axios";
import type {
  EmployeeContractData,
  EmployeeContractFormData,
} from "@/types/employee-contract";

// ── Helper: build FormData from contract data ──

function buildContractFormData(data: EmployeeContractFormData): FormData {
  const formData = new FormData();
  formData.append("code", data.code);
  formData.append("start_date", data.start_date);
  formData.append("end_date", data.end_date);
  formData.append("renewal", String(data.renewal));
  formData.append("amount", String(data.amount));
  formData.append("type", data.type);
  formData.append("status", data.status);
  if (data.file) formData.append("file", data.file);
  return formData;
}

// ── Service ──

export const employeeContractService = {
  list: (employeeId: string) =>
    api.get<EmployeeContractData[]>(
      `/api/employees/${employeeId}/contracts`,
    ),

  create: (employeeId: string, data: EmployeeContractFormData) =>
    api.post<EmployeeContractData>(
      `/api/employees/${employeeId}/contracts`,
      buildContractFormData(data),
      { headers: { "Content-Type": "multipart/form-data" } },
    ),

  update: (
    employeeId: string,
    contractId: string,
    data: EmployeeContractFormData,
  ) =>
    api.post<EmployeeContractData>(
      `/api/employees/${employeeId}/contracts/${contractId}`,
      buildContractFormData(data),
      { headers: { "Content-Type": "multipart/form-data" } },
    ),

  delete: (employeeId: string, contractId: string) =>
    api.delete(`/api/employees/${employeeId}/contracts/${contractId}`),
};
