/**
 * Group Employee types (กลุ่มพนักงาน)
 */

export interface GroupEmployeeData {
  id: string;
  work_assignment_id: string;
  employee_id: string;
  work_assignment: {
    id: string;
    property_id: string;
    property: {
      id: string;
      project_name: string | null;
    } | null;
  } | null;
  employee: {
    id: string;
    first_name: string;
    last_name: string;
  } | null;
}

/** Batch create — ส่งพนักงานหลายคนพร้อมกัน */
export interface GroupEmployeeBatchFormData {
  work_assignment_id: string;
  employee_ids: string[];
}
