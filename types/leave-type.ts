/**
 * Leave Type types
 */

export interface LeaveTypeData {
  id: string;
  title: string;
  total_days: number;
  amount_per_day: number;
  sort: number;
  publish: boolean;
}

export interface LeaveTypeFormData {
  title: string;
  total_days: number | string;
  amount_per_day: number | string;
}
