"use client";

import { useMemo, useRef, useCallback } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import interactionPlugin from "@fullcalendar/interaction";
import type { DateClickArg } from "@fullcalendar/interaction";
import type { EventClickArg, EventMountArg } from "@fullcalendar/core";

// ============================================================
// Types
// ============================================================

export interface CalendarEvent {
  id: string;
  title: string;
  start: string;
  end?: string;
  color?: string;
  extendedProps?: Record<string, unknown>;
}

interface AppCalendarProps {
  events: CalendarEvent[];
  onDateClick?: (dateStr: string) => void;
  onEventClick?: (event: CalendarEvent) => void;
  /** Callback after an event element is mounted — useful for adding tooltips */
  eventDidMount?: (info: EventMountArg) => void;
  height?: string | number;
  dayMaxEvents?: number;
  initialView?: "dayGridMonth" | "dayGridWeek";
  headerToolbar?: {
    left?: string;
    center?: string;
    right?: string;
  };
}

// ============================================================
// Color palette for events
// ============================================================

const EVENT_COLORS = [
  "hsl(221, 83%, 53%)", // blue
  "hsl(142, 71%, 45%)", // green
  "hsl(262, 83%, 58%)", // purple
  "hsl(25, 95%, 53%)",  // orange
  "hsl(0, 84%, 60%)",   // red
  "hsl(199, 89%, 48%)", // cyan
];

function getEventColor(index: number) {
  return EVENT_COLORS[index % EVENT_COLORS.length];
}

// ============================================================
// Component
// ============================================================

/**
 * Generic FullCalendar wrapper — Thai locale, dayGrid views, color palette.
 *
 * @example
 * ```tsx
 * <AppCalendar
 *   events={[{ id: "1", title: "Meeting", start: "2026-03-25" }]}
 *   onDateClick={(date) => console.log(date)}
 *   onEventClick={(event) => console.log(event)}
 * />
 * ```
 */
export function AppCalendar({
  events,
  onDateClick,
  onEventClick,
  eventDidMount,
  height = "auto",
  dayMaxEvents = 3,
  initialView = "dayGridMonth",
  headerToolbar,
}: AppCalendarProps) {
  const calendarRef = useRef<FullCalendar>(null);

  const calendarEvents = useMemo(
    () =>
      events.map((e, i) => ({
        id: e.id,
        title: e.title,
        start: e.start,
        end: e.end,
        backgroundColor: e.color ?? getEventColor(i),
        borderColor: e.color ?? getEventColor(i),
        extendedProps: e.extendedProps,
      })),
    [events]
  );

  const handleDateClick = useCallback(
    (arg: DateClickArg) => {
      onDateClick?.(arg.dateStr);
    },
    [onDateClick]
  );

  const handleEventClick = useCallback(
    (arg: EventClickArg) => {
      const { id, title, startStr, endStr, extendedProps, backgroundColor } =
        arg.event;
      onEventClick?.({
        id,
        title,
        start: startStr,
        end: endStr || undefined,
        color: backgroundColor || undefined,
        extendedProps: extendedProps as Record<string, unknown>,
      });
    },
    [onEventClick]
  );

  return (
    <div className="fc-wrapper">
      <FullCalendar
        ref={calendarRef}
        plugins={[dayGridPlugin, interactionPlugin]}
        initialView={initialView}
        locale="th"
        headerToolbar={
          headerToolbar ?? {
            left: "prev,next today",
            center: "title",
            right: "dayGridMonth,dayGridWeek",
          }
        }
        buttonText={{
          today: "วันนี้",
          month: "เดือน",
          week: "สัปดาห์",
        }}
        events={calendarEvents}
        dateClick={handleDateClick}
        eventClick={handleEventClick}
        eventDidMount={eventDidMount}
        height={height}
        dayMaxEvents={dayMaxEvents}
        eventDisplay="block"
        eventTimeFormat={{
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        }}
      />
    </div>
  );
}
