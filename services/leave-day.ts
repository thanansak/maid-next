import api from "@/lib/axios";
import { createCrudService } from "@/lib/create-service";
import type { LeaveDayData, LeaveDayFormData } from "@/types/leave-day";

const baseService = createCrudService<LeaveDayData, LeaveDayFormData>("/api/leave-days");

export const leaveDayService = {
  ...baseService,
  // Override: store handles both create & update via findOrNew
  update: (id: number | string, data: LeaveDayFormData) =>
    api.post<LeaveDayData>("/api/leave-days", { ...data, id }),
};
