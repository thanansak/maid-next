/**
 * Time Attendance types (เข้างาน — Daily Check-in)
 */

/** Row returned from GET /api/time-attendances/daily?date= */
export interface DailyAttendanceRow {
  group_employee_id: string;
  employee_id: string;
  employee: {
    id: string;
    first_name: string;
    last_name: string;
  } | null;
  work_assignment_id: string | null;
  work_assignment: {
    id: string;
    property_id: string;
    property: {
      id: string;
      project_name: string | null;
    } | null;
  } | null;
  date: string;
  attendance_id: string | null;
  type: "permanent" | "replacement";
  status: "present" | "absent" | "leave" | null;
  note: string | null;
  replacement_employee_id: string | null;
  replacement_employee: {
    id: string;
    first_name: string;
    last_name: string;
  } | null;
  leave_day_id: string | null;
}

/** Response from GET /api/time-attendances/daily?date= */
export interface DailyAttendanceResponse {
  rows: DailyAttendanceRow[];
  public_holiday: {
    id: string;
    title: string;
    start_date: string;
    end_date: string;
    amount_per_day: number | null;
  } | null;
}

/** Payload for POST /api/time-attendances (upsert) */
export interface TimeAttendancePayload {
  date: string;
  type: string;
  status: string;
  note?: string;
  work_assignment_id?: string;
  employee_id: string;
  replacement_employee_id?: string | null;
}

/** Payload for POST /api/time-attendances/bulk-status */
export interface BulkStatusPayload {
  date: string;
  status: string;
  employee_ids: string[];
}

/** Response from POST /api/time-attendances/bulk-status */
export interface BulkStatusResponse {
  updated: number;
  skipped: number;
}

/** สถิติสถานะการเข้างานรายวัน */
export interface AttendanceStats {
  total: number;
  present: number;
  absent: number;
  leave: number;
  unchecked: number;
}

/** ตัวกรองสำหรับตารางเข้างาน */
export interface AttendanceFilters {
  search: string;
  workAssignmentId: string;
  status: string;
}

// ============================================================
// History Types
// ============================================================

/** Row returned from GET /api/time-attendances/history */
export interface AttendanceHistoryRow {
  id: string;
  date: string;
  type: "permanent" | "replacement";
  status: "present" | "absent" | "leave";
  note: string | null;
  work_assignment_id: string | null;
  employee_id: string;
  replacement_employee_id: string | null;
  leave_day_id: string | null;
  employee: {
    id: string;
    first_name: string;
    last_name: string;
  } | null;
  work_assignment: {
    id: string;
    property_id: string;
    property: {
      id: string;
      project_name: string | null;
    } | null;
  } | null;
  replacement_employee: {
    id: string;
    first_name: string;
    last_name: string;
  } | null;
}

/** Paginated response from GET /api/time-attendances/history */
export interface AttendanceHistoryResponse {
  data: AttendanceHistoryRow[];
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

/** ตัวกรองสำหรับประวัติการเข้างาน */
export interface AttendanceHistoryFilters {
  startDate: string;
  endDate: string;
  employeeId: string;
  workAssignmentId: string;
  status: string;
}

/** สถิติรายเดือนต่อพนักงาน (จาก monthlyStats API) */
export interface MonthlyStatRow {
  employee_id: string;
  working_days: number;
  total_holiday: number;
  total_sick_day: number;
  sso_deduction: number;
}
