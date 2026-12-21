import api from "@/lib/axios";
import { createCrudService } from "@/lib/create-service";
import type { PaySlipData, PaySlipFormData, PaySlipDefaults } from "@/types/pay-slip";

const baseService = createCrudService<PaySlipData, PaySlipFormData>("/api/pay-slips");

export const paySlipService = {
  ...baseService,
  // Override: store handles both create & update via findOrNew
  update: (id: number | string, data: PaySlipFormData) =>
    api.post<PaySlipData>("/api/pay-slips", { ...data, id }),

  /** Get a single pay slip by ID (with income/deduction detail) */
  getById: (id: string) =>
    api.get<PaySlipData>(`/api/pay-slips/${id}`),

  /** Get pre-fill defaults for an employee */
  getDefaults: (employeeId: string) =>
    api.get<PaySlipDefaults>(`/api/pay-slips/employee/${employeeId}/defaults`),

  /** Download pay slip as PDF */
  downloadPdf: (id: string) =>
    api.get(`/api/pay-slips/${id}/pdf`, { responseType: "blob" }),

  /** Send pay slip via email */
  sendMail: (id: string, email: string) =>
    api.post(`/api/pay-slips/${id}/send-mail`, { email }),

  /** Get batch defaults for all employees for a given period */
  getBatchDefaults: (period: string) =>
    api.get(`/api/pay-slips/batch-defaults`, { params: { period } }),

  /** Save batch pay slips */
  batchCreate: (data: { period: string; date_of_paid: string; rows: unknown[] }) =>
    api.post(`/api/pay-slips/batch`, data),
};
