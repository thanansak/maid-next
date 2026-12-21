import api from "@/lib/axios";
import { createCrudService } from "@/lib/create-service";
import type { GenderData, GenderFormData } from "@/types/gender";

const baseService = createCrudService<GenderData, GenderFormData>(
  "/api/genders",
);

export const genderService = {
  ...baseService,
  // Override: store handles both create & update via findOrNew
  update: (id: number | string, data: GenderFormData) =>
    api.post<GenderData>("/api/genders", { ...data, id }),
};
