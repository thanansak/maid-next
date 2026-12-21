"use client";

import { IncomeExpenseAreaChart } from "@/components/shared/income-expense-area-chart";
import type { FinancialReportMonthlyItem } from "@/types/financial-report";

// ============================================================
// Financial Report wrapper — delegates to shared IncomeExpenseAreaChart
// ============================================================

interface FinancialReportMonthlyChartProps {
  data: FinancialReportMonthlyItem[];
  year: number;
}

export function FinancialReportMonthlyChart({ data, year }: FinancialReportMonthlyChartProps) {
  return (
    <IncomeExpenseAreaChart
      data={data}
      title="รายรับ vs รายจ่าย"
      description={`รายเดือน — ปี ${year}`}
      gradientIdPrefix="financial-report"
    />
  );
}
