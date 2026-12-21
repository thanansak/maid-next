import api from "@/lib/axios";
import { createCrudService } from "@/lib/create-service";
import type { LeaveTypeData, LeaveTypeFormData } from "@/types/leave-type";

const baseService = createCrudService<LeaveTypeData, LeaveTypeFormData>("/api/leave-types");

export const leaveTypeService = {
  ...baseService,
  // Override: store handles both create & update via findOrNew
  update: (id: number | string, data: LeaveTypeFormData) =>
    api.post<LeaveTypeData>("/api/leave-types", { ...data, id }),
};
