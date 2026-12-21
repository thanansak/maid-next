import api from "@/lib/axios";
import type {
  DailyAttendanceResponse,
  TimeAttendancePayload,
  BulkStatusPayload,
  BulkStatusResponse,
  AttendanceHistoryResponse,
  AttendanceHistoryFilters,
  MonthlyStatRow,
} from "@/types/time-attendance";

export const timeAttendanceService = {
  /** ดึงข้อมูลเช็คชื่อรายวัน */
  getDaily: (date: string) =>
    api.get<DailyAttendanceResponse>("/api/time-attendances/daily", {
      params: { date },
    }),

  /** Upsert: บันทึก/อัปเดตสถานะเข้างาน (date + employee_id = unique) */
  upsert: (data: TimeAttendancePayload) =>
    api.post("/api/time-attendances", data),

  /** Bulk update status สำหรับหลายพนักงานพร้อมกัน */
  bulkUpdateStatus: (data: BulkStatusPayload) =>
    api.post<BulkStatusResponse>("/api/time-attendances/bulk-status", data),

  /** ดึงประวัติการเข้างาน (paginated) */
  getHistory: (
    filters: Partial<AttendanceHistoryFilters> & { page?: number },
  ) =>
    api.get<AttendanceHistoryResponse>("/api/time-attendances/history", {
      params: {
        start_date: filters.startDate,
        end_date: filters.endDate,
        employee_id: filters.employeeId || undefined,
        work_assignment_id: filters.workAssignmentId || undefined,
        status: filters.status || undefined,
        page: filters.page,
      },
    }),

  /** ดึงสถิติรายเดือน (จำนวนวันทำงาน, วันหยุด, วันป่วย, ประกันสังคม) */
  getMonthlyStats: (period: string) =>
    api.get<MonthlyStatRow[]>("/api/time-attendances/monthly-stats", {
      params: { period },
    }),
};
