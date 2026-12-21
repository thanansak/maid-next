/**
 * Expense types
 */

export interface ExpenseData {
  id: string;
  title: string;
  amount: number;
  date: string;
  note: string | null;
  vat_type: string | null;
  vat_amount: number | null;
  withholding_tax_type: string | null;
  withholding_tax_amount: number | null;
  net_total: number | null;
  income_expenses_category_id: string;
  customer_id: string | null;
  category?: { id: string; title: string } | null;
  customer?: { id: string; first_name: string; last_name: string } | null;
  created_at: string;
  updated_at: string;
}

export interface ExpenseFormData {
  title: string;
  amount: number | string;
  date: string;
  note: string;
  vat_type: string;
  vat_amount: number | string;
  withholding_tax_type: string;
  withholding_tax_amount: number | string;
  net_total: number | string;
  income_expenses_category_id: string;
  customer_id: string;
}
