export type LeaveType = 'SHOW_BREAK_TIME' | 'DEDUCT_ACTUAL' | 'ALWAYS_HALF_DAY';
export type FullShiftLeaveType = 'ONE_DAY' | 'HALF_DAY_FOR_HALF_SHIFT';

export interface Shift {
  id: number;
  code: string;
  name: string;
  start_time: string;
  end_time: string;
  has_break: boolean;
  break_start: string | null;
  break_end: string | null;
  work_hours: number;
  grace_period_late: number;
  work_days: string[];
  is_active: boolean;
  half_day_leave_type: LeaveType;
  full_shift_leave_deduct: FullShiftLeaveType;
  daily_worker_rules: {
    pay_holiday_no_work?: boolean;
    pay_holiday_work_1x?: boolean;
    pay_holiday_work_2x?: boolean;
    pay_weekly_off_no_work?: boolean;
    pay_weekly_off_work_1x?: boolean;
    pay_weekly_off_work_2x?: boolean;
    pay_paid_leave?: boolean;
  } | null;
  created_at?: string;
  updated_at?: string;
}

export interface EmployeeSchedule {
  id?: number;
  employee_id: string;
  date: string;
  shift_id: number | null;
  is_weekly_off: boolean;
  is_holiday: boolean;
  status: string | null;
}

export interface ScheduleMatrixCell {
  id?: number;
  shift_id: number | null;
  shift_code: string | null;
  is_weekly_off: boolean;
  is_holiday: boolean;
  status: string | null;
}

export interface EmployeeScheduleMatrix {
  employee_id: string;
  code: string;
  first_name: string;
  last_name: string;
  position: string | null;
  schedules: Record<string, ScheduleMatrixCell>; // date format 'YYYY-MM-DD' mapping to cell data
}
