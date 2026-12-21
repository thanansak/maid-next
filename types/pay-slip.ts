/**
 * Pay Slip types
 */

export interface PaySlipData {
  id: string;
  loan_deduction: number;
  total_net_income: number;
  income_payment: number;
  deduction_payment: number;
  total_salary: number;
  date_of_paid: string;
  period: string;
  note: string | null;
  employee_id: string;
  bank_id: string;
  salary_id: string;
  bank_account_id: string;
  property_id: string;
  employee?: {
    id: string;
    code: string | null;
    first_name: string;
    last_name: string;
    position?: { id: string; title: string } | null;
  } | null;
  bank?: { id: string; name: string } | null;
  salary?: { id: string; amount: number; date: string } | null;
  bank_account?: {
    id: string;
    account_number: string;
    account_name: string;
    bank?: { id: string; name: string } | null;
  } | null;
  property?: { id: string; project_name: string } | null;
  income_detail?: Record<string, unknown> | null;
  deduction_detail?: Record<string, unknown> | null;
  created_at?: string;
  updated_at?: string;
}

export interface PaySlipFormData {
  loan_deduction: number | string;
  total_net_income: number | string;
  income_payment: number | string;
  deduction_payment: number | string;
  total_salary: number | string;
  date_of_paid: string;
  period: string;
  note: string;
  employee_id: string;
  bank_id: string;
  salary_id: string;
  bank_account_id: string;
  property_id: string;
}

/** Bank account option from /defaults endpoint */
export interface BankAccountOption {
  id: string;
  account_number: string | null;
  account_name: string | null;
  bank_id: string | null;
  bank?: { id: string; name: string } | null;
}

/** Response from GET /api/pay-slips/employee/{id}/defaults */
export interface PaySlipDefaults {
  employee: {
    id: string;
    code: string | null;
    first_name: string;
    last_name: string;
    position: { id: string; title: string } | null;
    avatar_url: string | null;
  };
  bank_accounts: BankAccountOption[];
  latest_salary: { id: string; amount: number; date: string } | null;
  work_property: { id: string; project_name: string } | null;
  latest_income_payment: Record<string, unknown> | null;
  latest_deduction_payment: Record<string, unknown> | null;
  existing_pay_slips: PaySlipData[];
}
