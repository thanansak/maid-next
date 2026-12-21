/**
 * Permission types
 */

export interface Permission {
  id: number;
  name: string;
  description: string | null;
  group: string | null;
  group_label: string | null;
  guard_name: string;
}

export interface PermissionFormData {
  name: string;
  description: string;
  group: string;
  group_label: string;
}

export interface PermissionBatchFormData {
  group: string;
  group_label: string;
  actions: string[];
}
