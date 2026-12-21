/**
 * Customer types
 */

export interface CustomerData {
  id: string;
  first_name: string;
  last_name: string;
  nickname: string | null;
  phone_number: string;
  line_id: string | null;
  sort: number;
  publish: boolean;
  properties: import("./customer-property").CustomerPropertyData[];
}

export interface CustomerFormData {
  first_name: string;
  last_name: string;
  nickname?: string;
  phone_number: string;
  line_id?: string;
}
