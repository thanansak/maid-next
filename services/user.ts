import { createCrudService } from "@/lib/create-service";
import type { UserData, UserFormData } from "@/types/user";

export const userService = createCrudService<UserData, UserFormData>(
  "/api/users",
);
