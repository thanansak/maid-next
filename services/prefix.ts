import api from "@/lib/axios";
import { createCrudService } from "@/lib/create-service";
import type { PrefixData, PrefixFormData } from "@/types/prefix";

const baseService = createCrudService<PrefixData, PrefixFormData>(
  "/api/prefixes",
);

export const prefixService = {
  ...baseService,
  // Override: store handles both create & update via findOrNew
  update: (id: number | string, data: PrefixFormData) =>
    api.post<PrefixData>("/api/prefixes", { ...data, id }),
};
