export interface Role {
  id: number;
  name: string;
  description: string | null;
  guard_name: string;
  permissions: string[];
}

export interface RoleFormData {
  name: string;
  description: string;
  permissions: string[];
}
