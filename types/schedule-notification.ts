// ============================================================
// Types — Schedule Notification
// ============================================================

export interface ScheduleNotification {
  id: string;
  title: string;
  note: string | null;
  email: string[] | null;
  date: string;
  sort: number;
  publish: boolean;
  created_at: string;
  updated_at: string;
}

export interface ScheduleNotificationForm {
  id?: string;
  title: string;
  note: string;
  emails: string[];
  date: string;
}
