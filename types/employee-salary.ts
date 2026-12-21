// ── Employee Salary Types ─────────────────────────────────

export interface EmployeeSalaryData {
  id: string;
  amount: number;
  date: string;
  employee_id: string;
  created_at?: string;
  updated_at?: string;
}

export interface EmployeeSalaryFormData {
  amount: number | string;
  date: string;
}
