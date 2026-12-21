import { createCrudService } from "@/lib/create-service";
import type { Role, RoleFormData } from "@/types/role";

export const roleService = createCrudService<Role, RoleFormData>("/api/roles");
