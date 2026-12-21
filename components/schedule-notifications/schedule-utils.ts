import type { ScheduleNotification } from "@/types/schedule-notification";

// ============================================================
// Constants
// ============================================================

export const DOT_COLORS = [
  "bg-blue-500",
  "bg-emerald-500",
  "bg-purple-500",
  "bg-orange-500",
  "bg-red-500",
  "bg-cyan-500",
];

// ============================================================
// Formatters
// ============================================================

/**
 * Parse date string as LOCAL time (not UTC).
 * Laravel sends "2026-03-23 14:00:00" which JS treats as UTC.
 * We replace the space with 'T' so it's treated as local time.
 */
function parseLocal(dateStr: string): Date {
  return new Date(dateStr.replace(" ", "T"));
}

/** Format "2026-03-23 14:30:00" → "14:30" */
export function formatTime(dateStr: string): string {
  const d = parseLocal(dateStr);
  if (isNaN(d.getTime())) return "";
  return d.toLocaleTimeString("th-TH", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

/** Format "2026-03-23 14:30:00" → "จ. 24 มี.ค. 2569" */
export function formatDateLabel(dateStr: string): string {
  const d = parseLocal(dateStr);
  return d.toLocaleDateString("th-TH", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

// ============================================================
// Date helpers
// ============================================================

export function isToday(dateStr: string): boolean {
  const d = parseLocal(dateStr);
  const n = new Date();
  return (
    d.getFullYear() === n.getFullYear() &&
    d.getMonth() === n.getMonth() &&
    d.getDate() === n.getDate()
  );
}

function toDateKey(dateStr: string): string {
  const d = parseLocal(dateStr);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

// ============================================================
// Grouping
// ============================================================

export interface DateGroup {
  dateKey: string;
  label: string;
  isToday: boolean;
  items: ScheduleNotification[];
}

/** Group schedules by date, sorted chronologically */
export function groupByDate(schedules: ScheduleNotification[]): DateGroup[] {
  const sorted = [...schedules].sort(
    (a, b) => parseLocal(a.date).getTime() - parseLocal(b.date).getTime()
  );

  const map = new Map<string, DateGroup>();
  for (const s of sorted) {
    const key = toDateKey(s.date);
    if (!map.has(key)) {
      map.set(key, {
        dateKey: key,
        label: formatDateLabel(s.date),
        isToday: isToday(s.date),
        items: [],
      });
    }
    map.get(key)!.items.push(s);
  }
  return Array.from(map.values());
}
