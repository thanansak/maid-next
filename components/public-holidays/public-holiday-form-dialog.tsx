"use client";

import { useState, useMemo, useEffect } from "react";
import { differenceInCalendarDays, parseISO } from "date-fns";

import { FormDialog, FormDialogFooter } from "@/components/shared/form-dialog";
import { FormContainer } from "@/components/form/form-container";
import { FormInput } from "@/components/form/form-input";
import { DateRangePicker } from "@/components/shared/date-range-picker";
import type { PublicHolidayData, PublicHolidayFormData } from "@/types/public-holiday";

// ============================================================
// Types
// ============================================================

interface PublicHolidayFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  publicHoliday?: PublicHolidayData | null;
  onSubmit: (data: PublicHolidayFormData) => Promise<unknown>;
  /** Pre-fill start_date when creating from calendar click (ISO "YYYY-MM-DD") */
  defaultStartDate?: string | null;
}

// ============================================================
// Helpers
// ============================================================

/** Derive default year (Buddhist) from existing data or clicked date */
function getDefaultYear(
  publicHoliday?: PublicHolidayData | null,
  defaultStartDate?: string | null,
): string {
  if (publicHoliday?.year) return publicHoliday.year;
  if (defaultStartDate) return String(new Date(defaultStartDate).getFullYear() + 543);
  return "";
}

/** Calculate total days between two ISO dates (inclusive) */
function calculateTotalDays(start: string | null, end: string | null): string {
  if (!start || !end) return "";
  const diff = differenceInCalendarDays(parseISO(end), parseISO(start)) + 1;
  return diff > 0 ? String(diff) : "1";
}

// ============================================================
// Component
// ============================================================

export function PublicHolidayFormDialog({
  open,
  onOpenChange,
  publicHoliday,
  onSubmit,
  defaultStartDate,
}: PublicHolidayFormDialogProps) {
  const isEditing = !!publicHoliday;

  // Date state — synced externally via key + prevState tracking
  const [startDate, setStartDate] = useState<string | null>(null);
  const [endDate, setEndDate] = useState<string | null>(null);

  // Reset dates when data source changes (edit → different record)
  const [prevHoliday, setPrevHoliday] = useState<PublicHolidayData | null>(null);
  const [prevDefault, setPrevDefault] = useState<string | null | undefined>(undefined);
  if (publicHoliday !== prevHoliday || defaultStartDate !== prevDefault) {
    setPrevHoliday(publicHoliday ?? null);
    setPrevDefault(defaultStartDate);
    setStartDate(publicHoliday?.start_date ?? defaultStartDate ?? null);
    setEndDate(publicHoliday?.end_date ?? null);
  }

  // Reset when dialog opens for a NEW record
  // (publicHoliday===null both times → render-time guard doesn’t fire)
  useEffect(() => {
    if (open && !publicHoliday) {
      setStartDate(defaultStartDate ?? null);
      setEndDate(null);
    }
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  const totalDays = useMemo(
    () => calculateTotalDays(startDate, endDate),
    [startDate, endDate],
  );

  const handleSubmit = async (formData: FormData) => {
    const data: PublicHolidayFormData = {
      title: formData.get("title") as string,
      year: formData.get("year") as string,
      start_date: startDate ?? "",
      end_date: endDate ?? "",
      amount_per_day: formData.get("amount_per_day") as string,
      total: totalDays || (formData.get("total") as string),
    };
    await onSubmit(data);
  };

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title={isEditing ? "แก้ไขข้อมูล" : "เพิ่มข้อมูล"}
      description={isEditing ? "แก้ไขวันหยุดนักขัตฤกษ์ที่มีอยู่" : "เพิ่มวันหยุดนักขัตฤกษ์ใหม่"}
    >
      <FormContainer
        key={publicHoliday?.id ?? defaultStartDate ?? "new"}
        onSubmit={handleSubmit}
        onSuccess={() => onOpenChange(false)}
        successMessage={isEditing ? "อัปเดตสำเร็จ" : "เพิ่มสำเร็จ"}
      >
        {({ isSubmitting, fieldErrors }) => (
          <>
            <FormInput
              name="title"
              label="ชื่อวันหยุด"
              placeholder="เช่น วันปีใหม่"
              defaultValue={publicHoliday?.title ?? ""}
              required
              error={fieldErrors.title}
            />

            <FormInput
              name="year"
              label="ปี (พ.ศ.)"
              placeholder="เช่น 2568"
              defaultValue={getDefaultYear(publicHoliday, defaultStartDate)}
              required
              error={fieldErrors.year}
            />

            <DateRangePicker
              label="ช่วงวันที่หยุด"
              valueFrom={startDate}
              valueTo={endDate}
              onChange={(from, to) => {
                setStartDate(from);
                setEndDate(to);
              }}
              placeholder="เลือกช่วงวันที่หยุด"
              required
              error={fieldErrors.start_date || fieldErrors.end_date}
              futureYears={2}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormInput
                name="total"
                label="จำนวนวัน"
                placeholder="เช่น 1"
                value={totalDays || (publicHoliday?.total?.toString() ?? "")}
                readOnly
                required
                error={fieldErrors.total}
              />
              <FormInput
                name="amount_per_day"
                label="ค่าต่อวัน (บาท)"
                placeholder="เช่น 500"
                defaultValue={publicHoliday?.amount_per_day?.toString() ?? ""}
                required
                error={fieldErrors.amount_per_day}
              />
            </div>

            <FormDialogFooter
              isSubmitting={isSubmitting}
              onCancel={() => onOpenChange(false)}
            />
          </>
        )}
      </FormContainer>
    </FormDialog>
  );
}
