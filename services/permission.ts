import api from "@/lib/axios";
import { createCrudService } from "@/lib/create-service";
import type {
  Permission,
  PermissionBatchFormData,
  PermissionFormData,
} from "@/types/permission";

export const permissionService = {
  ...createCrudService<Permission, PermissionFormData>("/api/permissions"),
  batchCreate: (data: PermissionBatchFormData) =>
    api.post<Permission[]>("/api/permissions/batch", data),
};
