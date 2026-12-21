/**
 * User-related TypeScript types
 */

export interface UserData {
  id: string;
  name: string;
  username: string;
  email: string;
  role: string;
  avatar_url: string | null;
  created_at: string;
}

export interface UserFormData {
  name: string;
  username: string;
  email: string;
  password?: string;
  role: string;
  avatar?: string;
}
