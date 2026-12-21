/**
 * Income Payment types
 */

export interface IncomePaymentData {
  id: string;
  working_days: number;
  total_job_day: number;
  total_holiday: number;
  total_sick_day: number;
  salary: number;
  job_benefit: number;
  ot_benefit: number;
  travel_fare: number;
  food_fare: number;
  shift_fee: number;
  position_benefit: number;
  phone_fare: number;
  other_benefit: number;
  incentive_bonus: number;
  holiday_fare: number;
  sick_leave_benefit: number;
  total_income: number;
  employee_id: string;
  employee?: { id: string; first_name: string; last_name: string } | null;
  created_at?: string;
  updated_at?: string;
}

export interface IncomePaymentFormData {
  working_days: number | string;
  total_job_day: number | string;
  total_holiday: number | string;
  total_sick_day: number | string;
  salary: number | string;
  job_benefit: number | string;
  ot_benefit: number | string;
  travel_fare: number | string;
  food_fare: number | string;
  shift_fee: number | string;
  position_benefit: number | string;
  phone_fare: number | string;
  other_benefit: number | string;
  incentive_bonus: number | string;
  holiday_fare: number | string;
  sick_leave_benefit: number | string;
  total_income: number | string;
  employee_id: string;
}
