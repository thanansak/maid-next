import api from '@/lib/axios';
import { Shift } from '@/types/schedule';

export const shiftService = {
  getShifts: async (params?: { search?: string; is_active?: boolean }) => {
    const response = await api.get<Shift[]>('/api/shifts', { params });
    return response.data;
  },

  getShift: async (id: number) => {
    const response = await api.get<Shift>(`/api/shifts/${id}`);
    return response.data;
  },

  createShift: async (data: Partial<Shift>) => {
    const response = await api.post<Shift>('/api/shifts', data);
    return response.data;
  },

  updateShift: async (id: number, data: Partial<Shift>) => {
    const response = await api.post<Shift>(`/api/shifts/${id}`, data);
    return response.data;
  },

  deleteShift: async (id: number) => {
    const response = await api.delete(`/api/shifts/${id}`);
    return response.data;
  },

  publishShift: async (id: number, is_active: boolean) => {
    const response = await api.patch<Shift>(`/api/shifts/${id}/publish`, { is_active });
    return response.data;
  }
};
