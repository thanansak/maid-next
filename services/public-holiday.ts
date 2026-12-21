import api from "@/lib/axios";
import { createCrudService } from "@/lib/create-service";
import type { PublicHolidayData, PublicHolidayFormData } from "@/types/public-holiday";

const baseService = createCrudService<PublicHolidayData, PublicHolidayFormData>("/api/public-holidays");

export const publicHolidayService = {
  ...baseService,
  // Override: store handles both create & update via findOrNew
  update: (id: number | string, data: PublicHolidayFormData) =>
    api.post<PublicHolidayData>("/api/public-holidays", { ...data, id }),
};
