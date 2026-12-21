"use client";

import {
  CategoryDonutChart,
  type CategoryDonutItem,
} from "@/components/shared/category-donut-chart";
import type { FinancialReportCategoryItem } from "@/types/financial-report";

// ============================================================
// Financial Report wrapper — delegates to shared CategoryDonutChart
// ============================================================

interface FinancialReportCategoryChartProps {
  data: FinancialReportCategoryItem[];
  title: string;
  description?: string;
}

export function FinancialReportCategoryChart({
  data,
  title,
  description,
}: FinancialReportCategoryChartProps) {
  return (
    <CategoryDonutChart
      data={data as CategoryDonutItem[]}
      title={title}
      description={description}
    />
  );
}
