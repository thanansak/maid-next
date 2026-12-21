/**
 * FinancialReport types
 */

import type { IncomeData } from "@/types/income";
import type { ExpenseData } from "@/types/expense";

// ── Summary ──────────────────────────────────────────

export interface FinancialReportSummary {
  total_income: number;
  total_expense: number;
  net_profit: number;
  profit_margin_percentage: number;
}

// ── Monthly Chart ────────────────────────────────────

export interface FinancialReportMonthlyItem {
  month: string;
  income: number;
  expense: number;
}

// ── Category & Customer Breakdown ────────────────────

export interface FinancialReportCategoryItem {
  category: string;
  total: number;
}

export interface FinancialReportCustomerItem {
  customer: string;
  total: number;
}

// ── Full Response ────────────────────────────────────

export interface FinancialReportData {
  year: number;
  summary: FinancialReportSummary;
  monthly_chart: FinancialReportMonthlyItem[];
  income_by_category: FinancialReportCategoryItem[];
  expense_by_category: FinancialReportCategoryItem[];
  income_by_customer: FinancialReportCustomerItem[];
  incomes: IncomeData[];
  expenses: ExpenseData[];
}
