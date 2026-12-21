/**
 * Customer Property types
 */

export interface CustomerPropertyData {
  id: string;
  project_name: string | null;
  house_no: string | null;
  village: string | null;
  building: string | null;
  alley: string | null;
  road: string | null;
  sub_district: string | null;
  district: string | null;
  province: string | null;
  zip_code: string | null;
  customer_id: string;
  logo_url: string | null;
  sort: number;
  publish: boolean;
  // Work Assignment fields (eager loaded)
  supervisor_wage: number | null;
  employee_wage: number | null;
  headcount: number | null;
}

export interface CustomerPropertyFormData {
  project_name?: string;
  house_no?: string;
  village?: string;
  building?: string;
  alley?: string;
  road?: string;
  sub_district?: string;
  district?: string;
  province?: string;
  zip_code?: string;
  customer_id: string;
  logo?: string; // base64 data URL
  supervisor_wage?: number | string;
  employee_wage?: number | string;
  headcount?: number | string;
}
