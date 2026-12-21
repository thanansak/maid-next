import { createCrudService } from "@/lib/create-service";
import type {
  GroupEmployeeData,
  GroupEmployeeBatchFormData,
} from "@/types/group-employee";

export const groupEmployeeService = createCrudService<
  GroupEmployeeData,
  GroupEmployeeBatchFormData
>("/api/group-employees");
