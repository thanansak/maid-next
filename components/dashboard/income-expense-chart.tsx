"use client";

import { IncomeExpenseAreaChart } from "@/components/shared/income-expense-area-chart";
import type { MonthlyChartItem } from "@/types/dashboard";

// ============================================================
// Dashboard wrapper — delegates to shared IncomeExpenseAreaChart
// ============================================================

interface IncomeExpenseChartProps {
  data: MonthlyChartItem[];
}

export function IncomeExpenseChart({ data }: IncomeExpenseChartProps) {
  return (
    <IncomeExpenseAreaChart
      data={data}
      title="รายรับ vs รายจ่าย"
      description="ย้อนหลัง 6 เดือน"
      gradientIdPrefix="dashboard"
    />
  );
}
