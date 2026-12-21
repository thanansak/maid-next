/**
 * Leave Day types
 */

export interface LeaveDayDocumentUrl {
  id: number;
  url: string;
  name: string;
}

export interface LeaveDayData {
  id: string;
  start_date: string;
  end_date: string;
  total: number;
  note: string | null;
  leave_type_id: string;
  employee_id: string;
  status: "approved" | "not_approved";
  document_urls?: LeaveDayDocumentUrl[];
}

export interface LeaveDayFormData {
  start_date: string;
  end_date: string;
  total: number | string;
  note?: string;
  leave_type_id: string;
  employee_id: string;
  status: string;
  documents?: { data: string; file_name: string }[];
  delete_document_ids?: number[];
}
