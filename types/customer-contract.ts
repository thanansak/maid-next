/**
 * Customer Contract types
 */

export type CustomerContractStatus =
  | "active"
  | "waiting_renewal"
  | "expire"
  | "cancel";

export const CONTRACT_STATUS_OPTIONS: { value: CustomerContractStatus; label: string }[] = [
  { value: "active",          label: "อยู่ระหว่างสัญญา" },
  { value: "waiting_renewal", label: "รอต่อสัญญา" },
  { value: "expire",          label: "หมดสัญญา" },
  { value: "cancel",          label: "ยกเลิกสัญญา" },
];

export interface CustomerContractData {
  id: string;
  code: string;
  title?: string;
  start_date: string;
  end_date: string;
  renewal: number;
  supervisor_count: number | null;
  employee_count: number | null;
  is_reserve: boolean;
  service_price_per_month: number | null;
  working_day: number | null;
  property_id: string;
  manager_name: string | null;
  manager_phone: string | null;
  manager_address: string | null;
  status: CustomerContractStatus;
  contract_url: string | null;
  sort: number;
  publish: boolean;
}

export interface CustomerContractFormData {
  code: string;
  title?: string;
  start_date: string;
  end_date: string;
  renewal: number;
  supervisor_count?: number;
  employee_count?: number;
  is_reserve?: boolean;
  service_price_per_month?: number;
  working_day?: number;
  property_id: string;
  manager_name?: string;
  manager_phone?: string;
  manager_address?: string;
  status?: CustomerContractStatus;
  contract_image?: string; // base64 data URL
}
