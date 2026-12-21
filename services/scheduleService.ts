import api from '@/lib/axios';
import { EmployeeScheduleMatrix } from '@/types/schedule';

export interface BulkUpdateScheduleData {
  employee_id: string;
  date: string;
  shift_id: number | null;
  is_weekly_off: boolean;
  is_holiday: boolean;
  status: string | null;
}

export const scheduleService = {
  getSchedules: async (params: { start_date: string; end_date: string; search?: string; position_id?: string; type?: string }) => {
    const response = await api.get<EmployeeScheduleMatrix[]>('/api/employee-schedules', { params });
    return response.data;
  },

  bulkUpdateSchedules: async (updates: BulkUpdateScheduleData[]) => {
    const response = await api.post('/api/employee-schedules/bulk', { updates });
    return response.data;
  }
};
