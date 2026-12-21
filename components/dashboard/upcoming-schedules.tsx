"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { UpcomingSchedule } from "@/types/dashboard";

// ============================================================
// Helpers
// ============================================================

function formatScheduleDate(dateStr: string): string {
  const d = new Date(dateStr.replace(" ", "T"));
  return d.toLocaleDateString("th-TH", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

function formatScheduleTime(dateStr: string): string {
  const d = new Date(dateStr.replace(" ", "T"));
  return d.toLocaleTimeString("th-TH", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

function isToday(dateStr: string): boolean {
  const d = new Date(dateStr.replace(" ", "T"));
  const n = new Date();
  return (
    d.getFullYear() === n.getFullYear() &&
    d.getMonth() === n.getMonth() &&
    d.getDate() === n.getDate()
  );
}

/**
 * Parse email field — may be string (legacy), string[] (new), or null
 */
function parseEmails(email: unknown): string[] {
  if (!email) return [];
  if (Array.isArray(email)) return email;
  if (typeof email === "string") {
    // Try JSON parse in case it's a JSON string
    try {
      const parsed = JSON.parse(email);
      if (Array.isArray(parsed)) return parsed;
    } catch {
      // not JSON, treat as single email
    }
    return [email];
  }
  return [];
}

// ============================================================
// Component
// ============================================================

interface UpcomingSchedulesProps {
  data: UpcomingSchedule[];
}

export function UpcomingSchedules({ data }: UpcomingSchedulesProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>นัดหมายที่จะถึง</CardTitle>
        <CardDescription>5 รายการถัดไป</CardDescription>
      </CardHeader>
      <CardContent>
        {data.length === 0 ? (
          <p className="text-muted-foreground py-8 text-center text-sm">
            ไม่มีนัดหมายที่กำลังจะถึง
          </p>
        ) : (
          <div className="space-y-3">
            <TooltipProvider>
              {data.map((s) => {
                const emails = parseEmails(s.email);
                return (
                  <div
                    key={s.id}
                    className="flex items-center justify-between rounded-lg border p-3"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className="truncate text-sm font-medium">
                          {s.title}
                        </p>
                        {isToday(s.date) && (
                          <Badge variant="destructive" className="text-[10px]">
                            วันนี้
                          </Badge>
                        )}
                      </div>
                      {emails.length > 0 && (
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <div className="flex flex-wrap gap-1 mt-1 cursor-default">
                              {emails.map((email) => (
                                <span
                                  key={email}
                                  className="inline-block text-[11px] bg-secondary text-secondary-foreground rounded-full px-2 py-0.5"
                                >
                                  {email}
                                </span>
                              ))}
                            </div>
                          </TooltipTrigger>
                          <TooltipContent side="bottom" className="max-w-xs">
                            <div className="space-y-1">
                              <p className="font-semibold text-xs">
                                📅 {s.title}
                              </p>
                              {s.note && (
                                <p className="text-xs opacity-80">
                                  📝 {s.note}
                                </p>
                              )}
                              <p className="text-xs opacity-80">
                                📧 ส่งแจ้งเตือน {emails.length} อีเมล
                              </p>
                              {emails.map((email) => (
                                <p
                                  key={email}
                                  className="text-xs opacity-70 pl-4"
                                >
                                  • {email}
                                </p>
                              ))}
                            </div>
                          </TooltipContent>
                        </Tooltip>
                      )}
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-sm font-medium">
                        {formatScheduleDate(s.date)}
                      </p>
                      <p className="text-muted-foreground text-xs">
                        {formatScheduleTime(s.date)} น.
                      </p>
                    </div>
                  </div>
                );
              })}
            </TooltipProvider>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
