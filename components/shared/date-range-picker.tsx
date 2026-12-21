"use client";

import { useMemo } from "react";
import { format, parseISO } from "date-fns";
import { th } from "date-fns/locale";
import { CalendarIcon } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import type { DateRange } from "react-day-picker";

// ============================================================
// Types
// ============================================================

interface DateRangePickerProps {
  /** Label shown above the trigger button */
  label?: string;
  /** ISO "YYYY-MM-DD" start date */
  valueFrom?: string | null;
  /** ISO "YYYY-MM-DD" end date */
  valueTo?: string | null;
  /** Called when the range changes — either or both values may be null */
  onChange?: (from: string | null, to: string | null) => void;
  /** Placeholder shown when no range is selected */
  placeholder?: string;
  required?: boolean;
  error?: string;
  disabled?: boolean;
  /** Earliest selectable year (default: current year - 10) */
  fromYear?: number;
  /** Latest selectable year (overrides futureYears if set) */
  toYear?: number;
  /** Number of years into the future to allow (default: 5) */
  futureYears?: number;
  className?: string;
}

// ============================================================
// Component
//
// NOTE: react-day-picker v9 has a known bug where combining
// numberOfMonths > 1 with captionLayout="dropdown" causes an
// infinite render loop. We therefore use numberOfMonths=1
// with dropdown caption to allow month & year selection.
// ============================================================

export function DateRangePicker({
  label,
  valueFrom,
  valueTo,
  onChange,
  placeholder = "เลือกช่วงวันที่",
  required = false,
  error,
  disabled = false,
  className,
  fromYear: fromYearProp,
  toYear: toYearProp,
  futureYears = 0,
}: DateRangePickerProps) {
  const resolvedFromYear = fromYearProp ?? new Date().getFullYear() - 10;
  const resolvedToYear = toYearProp ?? new Date().getFullYear() + futureYears;

  // Convert ISO strings → Date objects for react-day-picker
  const selected: DateRange | undefined = useMemo(() => {
    return valueFrom || valueTo
      ? {
          from: valueFrom ? parseISO(valueFrom) : undefined,
          to: valueTo ? parseISO(valueTo) : undefined,
        }
      : undefined;
  }, [valueFrom, valueTo]);

  const handleSelect = (range: DateRange | undefined) => {
    const from = range?.from ? format(range.from, "yyyy-MM-dd") : null;
    const to = range?.to ? format(range.to, "yyyy-MM-dd") : null;
    onChange?.(from, to);
  };

  // Format display text
  const displayText = (() => {
    if (valueFrom && valueTo) {
      const from = format(parseISO(valueFrom), "d MMM yyyy", { locale: th });
      const to = format(parseISO(valueTo), "d MMM yyyy", { locale: th });
      return `${from} — ${to}`;
    }
    if (valueFrom) {
      return format(parseISO(valueFrom), "d MMM yyyy", { locale: th }) + " — ...";
    }
    return null;
  })();

  return (
    <div className={cn("space-y-2", className)}>
      {label && (
        <Label>
          {label}
          {required && <span className="text-destructive ml-1">*</span>}
        </Label>
      )}
      <Popover>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="outline"
            disabled={disabled}
            className={cn(
              "w-full justify-start text-left font-normal",
              !displayText && "text-muted-foreground",
              error && "ring-1 ring-destructive"
            )}
          >
            <CalendarIcon className="mr-2 h-4 w-4 shrink-0" />
            {displayText ?? placeholder}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="range"
            locale={th}
            selected={selected}
            onSelect={handleSelect}
            numberOfMonths={1}
            defaultMonth={selected?.from}
            captionLayout="dropdown"
            fromYear={resolvedFromYear}
            toYear={resolvedToYear}
          />
        </PopoverContent>
      </Popover>
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
