"use client";

import { Button } from "@/components/ui/button";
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
import type { ScheduleNotification } from "@/types/schedule-notification";
import { DOT_COLORS, formatTime } from "./schedule-utils";

// ============================================================
// Types
// ============================================================

interface ScheduleItemProps {
  schedule: ScheduleNotification;
  colorIndex: number;
  onView: (schedule: ScheduleNotification) => void;
  onDelete: (id: string) => void;
}

// ============================================================
// Component — แสดงรายการนัดหมาย 1 รายการ พร้อม AlertDialog ยืนยันลบ
// ============================================================

export function ScheduleItem({
  schedule,
  colorIndex,
  onView,
  onDelete,
}: ScheduleItemProps) {
  return (
    <div className="flex items-center gap-3 rounded-lg border p-3 transition-colors hover:bg-accent">
      <span
        className={`h-3 w-3 shrink-0 rounded-full ${DOT_COLORS[colorIndex % DOT_COLORS.length]}`}
      />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium truncate">{schedule.title}</p>
        {schedule.note && (
          <p className="text-xs text-muted-foreground truncate">
            {schedule.note}
          </p>
        )}
      </div>
      <span className="text-sm font-mono text-muted-foreground shrink-0">
        {formatTime(schedule.date)}
      </span>
      <div className="flex gap-1 shrink-0">
        <Button variant="ghost" size="sm" onClick={() => onView(schedule)}>
          ดู
        </Button>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              className="text-destructive hover:text-destructive"
            >
              ลบ
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>ยืนยันการลบ</AlertDialogTitle>
              <AlertDialogDescription>
                คุณต้องการลบนัดหมาย &quot;{schedule.title}&quot; ใช่หรือไม่?
                การดำเนินการนี้ไม่สามารถย้อนกลับได้
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>ยกเลิก</AlertDialogCancel>
              <AlertDialogAction
                variant="destructive"
                onClick={() => onDelete(schedule.id)}
              >
                ลบ
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
}
