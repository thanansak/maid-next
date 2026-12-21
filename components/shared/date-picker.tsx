"use client";

import { useState } from "react";
import { format, parseISO } from "date-fns";
import { th } from "date-fns/locale";
import { CalendarIcon } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

// ============================================================
// Types
// ============================================================

interface DatePickerProps {
  label?: string;
  value?: string | null;          // ISO date string "YYYY-MM-DD"
  onChange?: (value: string | null) => void;
  placeholder?: string;
  required?: boolean;
  error?: string;
  disabled?: boolean;
  /** Earliest selectable year (default: 1950) */
  fromYear?: number;
  /** Latest selectable year (overrides futureYears if set) */
  toYear?: number;
  /** Number of years into the future to allow (default: 0 = current year) */
  futureYears?: number;
  /** Minimum selectable date — ISO string "YYYY-MM-DD" */
  minDate?: string | null;
  /** Maximum selectable date — ISO string "YYYY-MM-DD" */
  maxDate?: string | null;
  /** Default month to display when opened (ISO "YYYY-MM-DD"), useful for linked date pickers */
  defaultMonth?: string | null;
}

// ============================================================
// Component
// ============================================================

export function DatePicker({
  label,
  value,
  onChange,
  placeholder = "เลือกวันที่",
  required = false,
  error,
  disabled = false,
  fromYear: fromYearProp,
  toYear: toYearProp,
  futureYears = 0,
  minDate,
  maxDate,
  defaultMonth,
}: DatePickerProps) {
  const resolvedFromYear = fromYearProp ?? new Date().getFullYear() - 10;
  const resolvedToYear = toYearProp ?? new Date().getFullYear() + futureYears;
  const disabledMatcher = (date: Date) => {
    if (minDate) {
      const min = parseISO(minDate);
      if (date < min) return true;
    }
    if (maxDate) {
      const max = parseISO(maxDate);
      if (date > max) return true;
    }
    return false;
  };
  const [open, setOpen] = useState(false);

  const selected = value ? parseISO(value) : undefined;
  const resolvedDefaultMonth = selected
    ? selected
    : defaultMonth
      ? parseISO(defaultMonth)
      : undefined;

  const handleSelect = (date: Date | undefined) => {
    onChange?.(date ? format(date, "yyyy-MM-dd") : null);
    setOpen(false);
  };

  const trigger = (
    <Button
      type="button"
      variant="outline"
      disabled={disabled}
      className={cn(
        "w-full justify-start text-left font-normal",
        !selected && "text-muted-foreground",
        error && "ring-1 ring-destructive"
      )}
    >
      <CalendarIcon className="mr-2 h-4 w-4 shrink-0" />
      {selected
        ? format(selected, "d MMMM yyyy", { locale: th })
        : placeholder}
    </Button>
  );

  const content = (
    <div className="space-y-2">
      {label && (
        <Label>
          {label}
          {required && <span className="text-destructive ml-1">*</span>}
        </Label>
      )}
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>{trigger}</PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="single"
            locale={th}
            selected={selected}
            onSelect={handleSelect}
            defaultMonth={resolvedDefaultMonth}
            initialFocus
            captionLayout="dropdown-years"
            fromYear={resolvedFromYear}
            toYear={resolvedToYear}
            disabled={disabledMatcher}
          />
        </PopoverContent>
      </Popover>
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );

  return content;
}
