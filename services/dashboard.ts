import api from "@/lib/axios";
import type { DashboardData } from "@/types/dashboard";

// ============================================================
// Service — Dashboard
// ============================================================

export const dashboardService = {
  /** Fetch all dashboard data in a single call */
  getAll: () => api.get<DashboardData>("/api/dashboard"),
};
