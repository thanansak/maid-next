"use client";

import { FinancialReportSummaryCards } from "@/components/financial-reports/financial-report-summary-cards";
import { FinancialReportMonthlyChart } from "@/components/financial-reports/financial-report-monthly-chart";
import { FinancialReportCategoryChart } from "@/components/financial-reports/financial-report-category-chart";
import { FinancialReportCustomerChart } from "@/components/financial-reports/financial-report-customer-chart";
import { StaggerFadeIn } from "@/components/shared/stagger-fade-in";
import type { FinancialReportData } from "@/types/financial-report";

// ============================================================
// Executive Tab
// ============================================================

interface FinancialReportExecutiveTabProps {
  data: FinancialReportData;
}

export function FinancialReportExecutiveTab({ data }: FinancialReportExecutiveTabProps) {
  return (
    <div className="space-y-6">
      {/* ── KPI Row ── */}
      <StaggerFadeIn index={0}>
        <FinancialReportSummaryCards summary={data.summary} />
      </StaggerFadeIn>

      {/* ── Main Trends Row ── */}
      <StaggerFadeIn index={1} className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <FinancialReportMonthlyChart data={data.monthly_chart} year={data.year} />
        </div>
        <div className="lg:col-span-1">
          <FinancialReportCategoryChart
            data={data.income_by_category}
            title="สัดส่วนรายรับ"
            description="แยกตามหมวดหมู่"
          />
        </div>
      </StaggerFadeIn>

      {/* ── Additional Insights Row ── */}
      <StaggerFadeIn index={2} className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <FinancialReportCustomerChart data={data.income_by_customer} />
        </div>
        <div className="lg:col-span-1">
          <FinancialReportCategoryChart
            data={data.expense_by_category}
            title="สัดส่วนรายจ่าย"
            description="แยกตามหมวดหมู่"
          />
        </div>
      </StaggerFadeIn>
    </div>
  );
}
