import api from "@/lib/axios";
import type { FinancialReportData } from "@/types/financial-report";

// ============================================================
// Service — FinancialReport
// ============================================================

export interface ExportExcelParams {
  year: number;
  category_id?: string;
  customer_id?: string;
  date_from?: string;
  date_to?: string;
  search?: string;
}

export const financialReportService = {
  /** Fetch report data for a given year */
  getAll: (year: number) =>
    api.get<FinancialReportData>(`/api/financial-reports?year=${year}`),

  /** Download Excel export with optional filters */
  exportExcel: async (params: ExportExcelParams) => {
    const searchParams = new URLSearchParams();
    searchParams.set("year", String(params.year));
    if (params.category_id) searchParams.set("category_id", params.category_id);
    if (params.customer_id) searchParams.set("customer_id", params.customer_id);
    if (params.date_from) searchParams.set("date_from", params.date_from);
    if (params.date_to) searchParams.set("date_to", params.date_to);
    if (params.search) searchParams.set("search", params.search);

    const response = await api.get(`/api/financial-reports/export?${searchParams.toString()}`, {
      responseType: "blob",
    });

    // Trigger browser download
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `รายงานการเงิน_${params.year}.xlsx`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },
};
