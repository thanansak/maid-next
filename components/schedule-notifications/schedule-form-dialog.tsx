"use client";

import { useState, useEffect } from "react";
import { format } from "date-fns";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { FormInput } from "@/components/form/form-input";
import { DatePicker } from "@/components/shared/date-picker";
import { EmailTagInput } from "@/components/shared/email-tag-input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import type {
  ScheduleNotification,
  ScheduleNotificationForm,
} from "@/types/schedule-notification";

// ============================================================
// Types
// ============================================================

interface ScheduleFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  schedule: ScheduleNotification | null;
  defaultDate?: string;
  onSave: (data: ScheduleNotificationForm) => Promise<void>;
  onDelete?: (id: string) => Promise<void>;
}

// ============================================================
// Helpers
// ============================================================

/** Generate hour options (00–23) */
const HOURS = Array.from({ length: 24 }, (_, i) =>
  String(i).padStart(2, "0")
);

/** Generate minute options (00, 05, 10, ..., 55) */
const MINUTES = Array.from({ length: 12 }, (_, i) =>
  String(i * 5).padStart(2, "0")
);

function parseDateAndTime(value?: string | null): {
  dateStr: string;
  hour: string;
  minute: string;
} {
  if (!value) return { dateStr: "", hour: "09", minute: "00" };
  const d = new Date(value.replace(" ", "T"));
  if (isNaN(d.getTime())) return { dateStr: "", hour: "09", minute: "00" };
  return {
    dateStr: format(d, "yyyy-MM-dd"),
    hour: String(d.getHours()).padStart(2, "0"),
    minute: String(Math.round(d.getMinutes() / 5) * 5)
      .padStart(2, "0")
      .slice(0, 2),
  };
}

function combineDateAndTime(
  dateStr: string,
  hour: string,
  minute: string
): string {
  if (!dateStr) return "";
  return `${dateStr}T${hour}:${minute}`;
}

interface FormState {
  id?: string;
  title: string;
  note: string;
  emails: string[];
}

const EMPTY_FORM: FormState = {
  title: "",
  note: "",
  emails: [],
};

// ============================================================
// Component
// ============================================================

export function ScheduleFormDialog({
  open,
  onOpenChange,
  schedule,
  defaultDate,
  onSave,
  onDelete,
}: ScheduleFormDialogProps) {
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [dateStr, setDateStr] = useState("");
  const [hour, setHour] = useState("09");
  const [minute, setMinute] = useState("00");
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const isEdit = !!schedule;

  useEffect(() => {
    if (open) {
      if (schedule) {
        const { dateStr: ds, hour: h, minute: m } = parseDateAndTime(schedule.date);
        setForm({
          id: schedule.id,
          title: schedule.title,
          note: schedule.note ?? "",
          emails: schedule.email ?? [],
        });
        setDateStr(ds);
        setHour(h);
        setMinute(m);
      } else {
        setForm({ ...EMPTY_FORM });
        setDateStr(defaultDate ?? "");
        setHour("09");
        setMinute("00");
      }
    }
  }, [open, schedule, defaultDate]);

  const handleChange = (
    field: "title" | "note",
    value: string
  ) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const dateValue = combineDateAndTime(dateStr, hour, minute);
  const isValid = !!form.title && !!dateStr;

  const handleSubmit = async () => {
    if (!isValid) return;
    setIsSaving(true);
    try {
      await onSave({
        ...form,
        date: dateValue,
      });
      onOpenChange(false);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!schedule?.id || !onDelete) return;
    setIsDeleting(true);
    try {
      await onDelete(schedule.id);
      onOpenChange(false);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEdit ? "แก้ไขนัดหมาย" : "สร้างนัดหมาย"}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? "แก้ไขรายละเอียดนัดหมายของคุณ"
              : "กรอกข้อมูลเพื่อสร้างนัดหมายใหม่"}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {/* ── ชื่อนัด ── */}
          <FormInput
            name="title"
            label="ชื่อนัด"
            value={form.title}
            onChange={(e) => handleChange("title", e.target.value)}
            placeholder="ประชุมบอร์ด"
            required
          />

          {/* ── วันที่ (DatePicker ที่ใช้ทั้งโปรเจค) ── */}
          <DatePicker
            label="วันที่"
            value={dateStr || null}
            onChange={(v) => setDateStr(v ?? "")}
            required
            futureYears={5}
          />

          {/* ── เวลา (Hour + Minute Selects) ── */}
          <div className="space-y-2">
            <Label>เวลา</Label>
            <div className="flex items-center gap-2">
              <Select value={hour} onValueChange={setHour}>
                <SelectTrigger className="w-24">
                  <SelectValue placeholder="ชม." />
                </SelectTrigger>
                <SelectContent>
                  {HOURS.map((h) => (
                    <SelectItem key={h} value={h}>
                      {h}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <span className="text-lg font-semibold text-muted-foreground">
                :
              </span>
              <Select value={minute} onValueChange={setMinute}>
                <SelectTrigger className="w-24">
                  <SelectValue placeholder="นาที" />
                </SelectTrigger>
                <SelectContent>
                  {MINUTES.map((m) => (
                    <SelectItem key={m} value={m}>
                      {m}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <span className="text-sm text-muted-foreground">น.</span>
            </div>
          </div>

          {/* ── อีเมลแจ้งเตือน (Multi-Email Tag Input) ── */}
          <EmailTagInput
            label="อีเมลแจ้งเตือน"
            value={form.emails}
            onChange={(emails) =>
              setForm((prev) => ({ ...prev, emails }))
            }
            placeholder="พิมพ์อีเมลแล้วกด Enter"
          />

          {/* ── หมายเหตุ ── */}
          <FormInput
            name="note"
            label="หมายเหตุ"
            value={form.note}
            onChange={(e) => handleChange("note", e.target.value)}
            placeholder="รายละเอียดเพิ่มเติม"
          />
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          {isEdit && onDelete && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  variant="destructive"
                  disabled={isDeleting || isSaving}
                  className="mr-auto"
                >
                  {isDeleting ? "กำลังลบ..." : "ลบ"}
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>ยืนยันการลบ</AlertDialogTitle>
                  <AlertDialogDescription>
                    คุณต้องการลบนัดหมาย &quot;{schedule?.title}&quot; ใช่หรือไม่?
                    การดำเนินการนี้ไม่สามารถย้อนกลับได้
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>ยกเลิก</AlertDialogCancel>
                  <AlertDialogAction
                    variant="destructive"
                    onClick={handleDelete}
                  >
                    ลบ
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isSaving || isDeleting}
          >
            ยกเลิก
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={isSaving || isDeleting || !isValid}
          >
            {isSaving ? "กำลังบันทึก..." : "บันทึก"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
