import api from "@/lib/axios";
import { createCrudService } from "@/lib/create-service";
import type { WorkAssignmentData, WorkAssignmentFormData } from "@/types/work-assignment";

const baseService = createCrudService<WorkAssignmentData, WorkAssignmentFormData>("/api/work-assignments");

export const workAssignmentService = {
  ...baseService,
  // Override: store handles both create & update via findOrNew
  update: (id: number | string, data: WorkAssignmentFormData) =>
    api.post<WorkAssignmentData>("/api/work-assignments", { ...data, id }),
};
