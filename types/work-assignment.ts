/**
 * Work Assignment types (สถานที่ปฏิบัติงาน)
 */

export interface WorkAssignmentProperty {
  id: string;
  project_name: string | null;
  customer?: {
    id: string;
    first_name: string;
    last_name: string;
  } | null;
}

export interface WorkAssignmentData {
  id: string;
  supervisor_wage: number | null;
  employee_wage: number | null;
  headcount: number | null;
  property_id: string;
  property: WorkAssignmentProperty | null;
}

export interface WorkAssignmentFormData {
  supervisor_wage: number | string;
  employee_wage: number | string;
  headcount: number | string;
  property_id: string;
}
