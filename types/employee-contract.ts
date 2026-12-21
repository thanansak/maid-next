// ── Employee Contract Types ──────────────────────────────────

export interface EmployeeContractData {
  id: string;
  code: string;
  start_date: string;
  end_date: string;
  renewal: number;
  amount: number;
  type: string;
  status: string;
  employee_id: string;
  file_url?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface EmployeeContractFormData {
  code: string;
  start_date: string;
  end_date: string;
  renewal: number;
  amount: number | string;
  type: string;
  status: string;
  file?: File | null;
}
