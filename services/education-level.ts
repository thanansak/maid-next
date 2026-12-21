import api from "@/lib/axios";
import { createCrudService } from "@/lib/create-service";
import type { EducationLevelData, EducationLevelFormData } from "@/types/education-level";

const baseService = createCrudService<EducationLevelData, EducationLevelFormData>(
  "/api/education-levels",
);

export const educationLevelService = {
  ...baseService,
  // Override: store handles both create & update via findOrNew
  update: (id: number | string, data: EducationLevelFormData) =>
    api.post<EducationLevelData>("/api/education-levels", { ...data, id }),
};
