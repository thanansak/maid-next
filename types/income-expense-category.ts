/**
 * Income Expense Category types
 */

export interface IncomeExpenseCategoryData {
  id: string;
  title: string;
  type: string; // "income" | "expense"
  sort: number;
  publish: boolean;
}

export interface IncomeExpenseCategoryFormData {
  title: string;
  type: string;
}
