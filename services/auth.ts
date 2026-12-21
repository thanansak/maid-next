import api from "@/lib/axios";
import type { User, LoginCredentials, AuthResponse } from "@/types/auth";

export const authService = {
  /**
   * Get CSRF cookie from Sanctum (required before login).
   */
  csrfCookie: () => api.get("/sanctum/csrf-cookie"),

  /**
   * Login with email or username.
   */
  login: (credentials: LoginCredentials) =>
    api.post<AuthResponse>("/api/login", credentials),

  /**
   * Logout and invalidate session.
   */
  logout: () => api.post("/api/logout"),

  /**
   * Get the currently authenticated user.
   */
  getUser: () => api.get<User>("/api/user"),
};
