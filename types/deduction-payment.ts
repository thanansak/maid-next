/**
 * Deduction Payment types
 */

export interface DeductionPaymentData {
  id: string;
  // Fields เดิม
  total_absence_day: number;
  absence_deduction: number;
  card_deduction: number;
  salary_advance: number;
  // Fields ใหม่ (ตามสลิปจริง)
  work_guarantee: number;
  advance_day_5: number;
  advance_day_10: number;
  advance_day_15: number;
  advance_day_20: number;
  emergency_advance: number;
  // Fields เดิม (ค่าเสื้อผ้า)
  shirt_cost: number;
  pant_cost: number;
  shoe_cost: number;
  total_cloth: number;
  // ประกันสังคม + ภาษี
  sso_deduction: number;
  withholding_tax: number;
  total_deduction: number;
  employee_id: string;
  employee?: { id: string; first_name: string; last_name: string } | null;
  created_at?: string;
  updated_at?: string;
}

export interface DeductionPaymentFormData {
  total_absence_day: number | string;
  absence_deduction: number | string;
  card_deduction: number | string;
  salary_advance: number | string;
  work_guarantee: number | string;
  advance_day_5: number | string;
  advance_day_10: number | string;
  advance_day_15: number | string;
  advance_day_20: number | string;
  emergency_advance: number | string;
  shirt_cost: number | string;
  pant_cost: number | string;
  shoe_cost: number | string;
  total_cloth: number | string;
  sso_deduction: number | string;
  withholding_tax: number | string;
  total_deduction: number | string;
  employee_id: string;
}
