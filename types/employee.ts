/**
 * Employee types
 */

import type { EmployeeContractData } from "@/types/employee-contract";
import type { EmployeeSalaryData } from "@/types/employee-salary";

// ── Address ──────────────────────────────────────────────────

export interface EmployeeAddressData {
  id?: string;
  house_no?: string | null;
  village?: string | null;
  building?: string | null;
  alley?: string | null;
  road?: string | null;
  sub_district?: string | null;
  district?: string | null;
  province?: string | null;
  zip_code?: string | null;
  employee_id?: string;
}

// ── Bank Account ─────────────────────────────────────────────

export interface EmployeeBankAccountData {
  id?: string;
  account_number?: string | null;
  account_name?: string | null;
  bank_id?: string | null;
  employee_id?: string;
  bank?: { id: string; title: string } | null;
}

// ── Employee ─────────────────────────────────────────────────

export interface EmployeeData {
  id: string;
  first_name: string;
  last_name: string;
  nickname?: string | null;
  phone_number: string;
  line_id?: string | null;
  citizen_id: string;
  emergency_contact_name: string;
  emergency_phone_number: string;
  emergency_contact_relationship: string;
  type: string;
  birthday?: string | null;
  social_security_fund: boolean;
  position_id?: string | null;
  education_level_id?: string | null;
  gender_id?: string | null;
  prefix_id?: string | null;
  sort: number;
  publish: boolean;
  // Nested relationships (loaded on show)
  addresses?: EmployeeAddressData[];
  bank_accounts?: EmployeeBankAccountData[];
  contracts?: EmployeeContractData[];
  salaries?: EmployeeSalaryData[];
  document_urls?: { id: number; name: string; url: string }[];
  avatar_url?: string | null;
  work_location?: string | null;
}

// ── Form Data (sent to API) ──────────────────────────────────

export interface EmployeeAddressFormData {
  house_no?: string;
  village?: string;
  building?: string;
  alley?: string;
  road?: string;
  sub_district?: string;
  district?: string;
  province?: string;
  zip_code?: string;
}

export interface EmployeeBankAccountFormData {
  id?: string;
  account_number?: string;
  account_name?: string;
  bank_id?: string | null;
}

export interface EmployeeFormData {
  first_name: string;
  last_name: string;
  nickname?: string | null;
  phone_number: string;
  line_id?: string | null;
  citizen_id: string;
  emergency_contact_name: string;
  emergency_phone_number: string;
  emergency_contact_relationship: string;
  type: string;
  birthday?: string | null;
  social_security_fund: boolean;
  position_id?: string | null;
  education_level_id?: string | null;
  gender_id?: string | null;
  prefix_id?: string | null;
  // Nested sub-resources
  address?: EmployeeAddressFormData;
  bank_accounts?: EmployeeBankAccountFormData[];
  // Avatar (base64)
  avatar?: string | null;
  // Documents (base64)
  documents?: { data: string; file_name: string }[];
  // Document deletions
  delete_document_ids?: number[];
}
