import api from "@/lib/axios";
import { createCrudService } from "@/lib/create-service";
import type { PositionData, PositionFormData } from "@/types/position";

const baseService = createCrudService<PositionData, PositionFormData>(
  "/api/positions",
);

export const positionService = {
  ...baseService,
  // Override: store handles both create & update via findOrNew
  update: (id: number | string, data: PositionFormData) =>
    api.post<PositionData>("/api/positions", { ...data, id }),
};
