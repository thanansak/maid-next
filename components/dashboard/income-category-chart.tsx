"use client";

import {
  CategoryDonutChart,
  type CategoryDonutItem,
} from "@/components/shared/category-donut-chart";
import type { IncomeCategoryItem } from "@/types/dashboard";

// ============================================================
// Dashboard wrapper — delegates to shared CategoryDonutChart
// ============================================================

interface IncomeCategoryChartProps {
  data: IncomeCategoryItem[];
}

export function IncomeCategoryChart({ data }: IncomeCategoryChartProps) {
  // IncomeCategoryItem already satisfies CategoryDonutItem shape
  return (
    <CategoryDonutChart
      data={data as CategoryDonutItem[]}
      title="สัดส่วนรายรับ"
      description="แยกตามหมวดหมู่"
    />
  );
}
