import api from "@/lib/axios";
import type {
  ScheduleNotification,
  ScheduleNotificationForm,
} from "@/types/schedule-notification";

// ============================================================
// Service — Schedule Notifications
// ============================================================

export const scheduleNotificationService = {
  /** Get all schedule notifications */
  getAll: () => api.get<ScheduleNotification[]>("/api/schedule-notifications"),

  /** Create or update a schedule notification */
  save: (data: ScheduleNotificationForm) =>
    api.post<ScheduleNotification>("/api/schedule-notifications", {
      ...data,
      email: data.emails, // backend expects 'email' field (JSON array)
    }),

  /** Delete a schedule notification */
  destroy: (id: string) =>
    api.delete<{ message: string }>(`/api/schedule-notifications/${id}`),

  /** Toggle publish status */
  togglePublish: (id: string) =>
    api.patch<ScheduleNotification>(
      `/api/schedule-notifications/${id}/publish`
    ),

  /** Reorder */
  reorder: (orderedIds: string[]) =>
    api.post<{ message: string }>("/api/schedule-notifications/sort", {
      orderedIds,
    }),
};
