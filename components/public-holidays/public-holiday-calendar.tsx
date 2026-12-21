"use client";

import { useMemo } from "react";
import { th } from "date-fns/locale";
import { eachDayOfInterval, parseISO, format, isToday } from "date-fns";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { formatThaiDate } from "@/lib/format";
import type { PublicHolidayData } from "@/types/public-holiday";

// ============================================================
// Types
// ============================================================

interface PublicHolidayCalendarProps {
  holidays: PublicHolidayData[];
  year: number;
  /** Called when clicking an empty day (passes ISO date string) */
  onDayClick?: (dateISO: string) => void;
  /** Called when clicking a day that has a holiday */
  onHolidayClick?: (holiday: PublicHolidayData) => void;
}

interface DayCellProps {
  date: Date | null;
  holidayMap: Map<string, PublicHolidayData[]>;
  onDayClick?: (dateISO: string) => void;
  onHolidayClick?: (holiday: PublicHolidayData) => void;
}

// ============================================================
// Helpers
// ============================================================

const THAI_WEEKDAYS = ["อา", "จ", "อ", "พ", "พฤ", "ศ", "ส"];

/** Build a Map<"yyyy-MM-dd", PublicHolidayData[]> for O(1) lookup */
function buildHolidayMap(holidays: PublicHolidayData[]) {
  const map = new Map<string, PublicHolidayData[]>();

  for (const h of holidays) {
    if (!h.publish || !h.start_date) continue;

    const start = parseISO(h.start_date);
    const end = h.end_date ? parseISO(h.end_date) : start;

    for (const d of eachDayOfInterval({ start, end })) {
      const key = format(d, "yyyy-MM-dd");
      const list = map.get(key) ?? [];
      list.push(h);
      map.set(key, list);
    }
  }

  return map;
}

/** Build a 2D grid of weeks (rows) × days (cols) for a given month */
function getMonthWeeks(year: number, month: number): (Date | null)[][] {
  const firstDay = new Date(year, month, 1);
  const totalDays = new Date(year, month + 1, 0).getDate();
  const startDow = firstDay.getDay();

  const weeks: (Date | null)[][] = [];
  let week: (Date | null)[] = Array(startDow).fill(null);

  for (let day = 1; day <= totalDays; day++) {
    week.push(new Date(year, month, day));
    if (week.length === 7) {
      weeks.push(week);
      week = [];
    }
  }

  if (week.length > 0) {
    while (week.length < 7) week.push(null);
    weeks.push(week);
  }

  return weeks;
}

// ============================================================
// Sub-components
// ============================================================

function DayCell({ date, holidayMap, onDayClick, onHolidayClick }: DayCellProps) {
  if (!date) return <td className="h-8 p-0" />;

  const key = format(date, "yyyy-MM-dd");
  const holidays = holidayMap.get(key);
  const isHoliday = !!holidays?.length;
  const isWeekend = date.getDay() === 0 || date.getDay() === 6;
  const today = isToday(date);
  const isClickable = (isHoliday && !!onHolidayClick) || (!isHoliday && !!onDayClick);

  const handleClick = () => {
    if (isHoliday && onHolidayClick && holidays) {
      onHolidayClick(holidays[0]);
    } else {
      onDayClick?.(key);
    }
  };

  const cell = (
    <td className="h-8 p-0 text-center">
      <div
        role="button"
        tabIndex={0}
        onClick={handleClick}
        onKeyDown={(e) => e.key === "Enter" && handleClick()}
        className={cn(
          "relative mx-auto flex h-8 w-8 items-center justify-center rounded-md text-xs transition-colors",
          isClickable ? "cursor-pointer" : "cursor-default",
          today && "bg-primary font-bold text-primary-foreground",
          isHoliday && !today && "bg-red-50 font-semibold text-red-600 dark:bg-red-950/30 dark:text-red-400",
          isWeekend && !isHoliday && !today && "text-muted-foreground/60",
          !isHoliday && !today && "hover:bg-muted/50",
          isHoliday && "hover:bg-red-100 dark:hover:bg-red-950/50",
        )}
      >
        {date.getDate()}
        {isHoliday && (
          <span className="absolute bottom-0.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-red-500" />
        )}
      </div>
    </td>
  );

  if (!isHoliday) return cell;

  return (
    <Tooltip>
      <TooltipTrigger asChild>{cell}</TooltipTrigger>
      <TooltipContent side="top" className="max-w-[240px]">
        {holidays.map((h, i) => (
          <div key={i} className="text-xs">
            <p className="font-semibold">{h.title}</p>
            <p className="text-gray-300">
              {formatThaiDate(h.start_date)}
              {h.end_date && h.end_date !== h.start_date && (
                <> — {formatThaiDate(h.end_date)}</>
              )}
            </p>
          </div>
        ))}
      </TooltipContent>
    </Tooltip>
  );
}

// ============================================================
// Main Component
// ============================================================

export function PublicHolidayCalendar({
  holidays,
  year,
  onDayClick,
  onHolidayClick,
}: PublicHolidayCalendarProps) {
  const holidayMap = useMemo(() => buildHolidayMap(holidays), [holidays]);

  const months = useMemo(
    () =>
      Array.from({ length: 12 }, (_, i) => ({
        index: i,
        label: `${format(new Date(year, i, 1), "LLLL", { locale: th })} ${year + 543}`,
        weeks: getMonthWeeks(year, i),
      })),
    [year],
  );

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {months.map((month) => (
        <div key={month.index} className="rounded-xl border bg-card p-3 shadow-sm">
          <h3 className="mb-2 text-center text-sm font-semibold capitalize text-foreground">
            {month.label}
          </h3>

          <table className="w-full border-collapse">
            <thead>
              <tr>
                {THAI_WEEKDAYS.map((day, i) => (
                  <th
                    key={i}
                    className={cn(
                      "h-7 text-center text-[0.65rem] font-medium",
                      i === 0 || i === 6 ? "text-muted-foreground/60" : "text-muted-foreground",
                    )}
                  >
                    {day}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {month.weeks.map((week, wi) => (
                <tr key={wi}>
                  {week.map((date, di) => (
                    <DayCell
                      key={di}
                      date={date}
                      holidayMap={holidayMap}
                      onDayClick={onDayClick}
                      onHolidayClick={onHolidayClick}
                    />
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </div>
  );
}
