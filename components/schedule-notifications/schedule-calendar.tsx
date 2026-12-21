"use client";

import { useMemo, useCallback, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AppCalendar } from "@/components/shared/app-calendar";
import type { CalendarEvent } from "@/components/shared/app-calendar";
import type { ScheduleNotification } from "@/types/schedule-notification";
import type { EventMountArg } from "@fullcalendar/core";
import { formatTime } from "./schedule-utils";

// ============================================================
// Types
// ============================================================

interface ScheduleCalendarProps {
  schedules: ScheduleNotification[];
  onDateClick: (dateStr: string) => void;
  onEventClick: (schedule: ScheduleNotification) => void;
}

interface TooltipState {
  schedule: ScheduleNotification;
  x: number;
  y: number;
}

// ============================================================
// Component — thin adapter: ScheduleNotification[] → CalendarEvent[]
// ============================================================

export function ScheduleCalendar({
  schedules,
  onDateClick,
  onEventClick,
}: ScheduleCalendarProps) {
  const [tooltip, setTooltip] = useState<TooltipState | null>(null);
  const hideTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const events: CalendarEvent[] = useMemo(
    () =>
      schedules.map((s) => ({
        id: s.id,
        title: s.title,
        start: s.date,
        extendedProps: { schedule: s },
      })),
    [schedules]
  );

  // Attach mouseenter/mouseleave to each event element
  const handleEventDidMount = useCallback((info: EventMountArg) => {
    const schedule = info.event.extendedProps?.schedule as
      | ScheduleNotification
      | undefined;
    if (!schedule) return;

    const el = info.el;

    const onMouseEnter = () => {
      if (hideTimeoutRef.current) {
        clearTimeout(hideTimeoutRef.current);
        hideTimeoutRef.current = null;
      }
      const rect = el.getBoundingClientRect();
      setTooltip({
        schedule,
        x: rect.left + rect.width / 2,
        y: rect.top,
      });
    };

    const onMouseLeave = () => {
      hideTimeoutRef.current = setTimeout(() => {
        setTooltip(null);
      }, 100);
    };

    el.addEventListener("mouseenter", onMouseEnter);
    el.addEventListener("mouseleave", onMouseLeave);

    // Cleanup (FullCalendar may re-render events)
    return () => {
      el.removeEventListener("mouseenter", onMouseEnter);
      el.removeEventListener("mouseleave", onMouseLeave);
    };
  }, []);

  const emails = tooltip?.schedule.email ?? [];

  return (
    <>
      <AppCalendar
        events={events}
        onDateClick={onDateClick}
        onEventClick={(e) =>
          onEventClick(e.extendedProps?.schedule as ScheduleNotification)
        }
        eventDidMount={handleEventDidMount}
      />

      {/* ── Custom Styled Tooltip (Portal) ── */}
      {tooltip &&
        typeof window !== "undefined" &&
        createPortal(
          <div
            className="fixed z-[9999] pointer-events-none"
            style={{
              left: tooltip.x,
              top: tooltip.y,
              transform: "translate(-50%, -100%)",
            }}
          >
            <div className="mb-2 rounded-xl bg-popover text-popover-foreground shadow-xl ring-1 ring-foreground/10 p-3 min-w-[220px] max-w-[320px] animate-in fade-in-0 zoom-in-95 duration-150">
              {/* Title */}
              <p className="text-sm font-semibold truncate">
                📅 {tooltip.schedule.title}
              </p>

              {/* Time */}
              <p className="text-xs text-muted-foreground mt-1">
                🕐 {formatTime(tooltip.schedule.date)}
              </p>

              {/* Note */}
              {tooltip.schedule.note && (
                <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                  📝 {tooltip.schedule.note}
                </p>
              )}

              {/* Emails */}
              {emails.length > 0 && (
                <div className="mt-2 pt-2 border-t border-border">
                  <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-1">
                    📧 ส่งแจ้งเตือน ({emails.length})
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {emails.map((email) => (
                      <span
                        key={email}
                        className="inline-block text-[11px] bg-secondary text-secondary-foreground rounded-full px-2 py-0.5"
                      >
                        {email}
                      </span>
                    ))}
                  </div>
                </div>
              )}


            </div>
          </div>,
          document.body
        )}
    </>
  );
}
