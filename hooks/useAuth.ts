"use client";

import { useContext } from "react";
import { AuthContext } from "@/contexts/auth-context";

/**
 * Hook สำหรับเข้าถึง auth state ทั้งแอป
 *
 * ต้องใช้ภายใน <AuthProvider> เสมอ
 *
 * @example
 * const { user, login, logout, isLoading, error } = useAuth();
 */
export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within <AuthProvider>");
  }

  return context;
}
