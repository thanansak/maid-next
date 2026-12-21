/**
 * Auth-related TypeScript types
 */

export interface User {
  id: string;
  name: string;
  username: string;
  email: string;
  email_verified_at: string | null;
  avatar_url: string | null;
  role: string;
  roles: string[];
  permissions: string[];
  created_at: string;
  updated_at: string;
}

export interface LoginCredentials {
  login: string;
  password: string;
  remember?: boolean;
}

export interface AuthResponse {
  user: User;
}

export interface AuthError {
  message: string;
  errors?: Record<string, string[]>;
}
