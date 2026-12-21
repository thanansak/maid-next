/**
 * Group Employee Transfer History types (ประวัติการเปลี่ยนกลุ่มพนักงาน)
 */

export type TransferAction = "assigned" | "removed" | "transferred";

export interface TransferHistoryData {
  id: string;
  employee_id: string;
  from_work_assignment_id: string | null;
  to_work_assignment_id: string | null;
  action: TransferAction;
  performed_by: string | null;
  note: string | null;
  created_at: string;
  employee: {
    id: string;
    first_name: string;
    last_name: string;
  } | null;
  from_work_assignment: {
    id: string;
    property_id: string;
    property: {
      id: string;
      project_name: string | null;
    } | null;
  } | null;
  to_work_assignment: {
    id: string;
    property_id: string;
    property: {
      id: string;
      project_name: string | null;
    } | null;
  } | null;
  performed_by_user: {
    id: string;
    name: string;
  } | null;
}
