"use client";

import { useState, useEffect, useCallback } from "react";
import dynamic from "next/dynamic";
import { Button } from "@/components/ui/button";
import { ContentCard } from "@/components/shared/content-card";
import { PageHeader } from "@/components/shared/page-header";
import { PageLoading } from "@/components/shared/page-loading";
import { ScheduleFormDialog } from "@/components/schedule-notifications/schedule-form-dialog";
import { ScheduleListPanel } from "@/components/schedule-notifications/schedule-list-panel";
import { scheduleNotificationService } from "@/services/schedule-notification";
import type {
  ScheduleNotification,
  ScheduleNotificationForm,
} from "@/types/schedule-notification";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";

// ============================================================
// Dynamic import — FullCalendar ต้องเป็น client-only
// ============================================================

const ScheduleCalendar = dynamic(
  () =>
    import("@/components/schedule-notifications/schedule-calendar").then(
      (mod) => mod.ScheduleCalendar
    ),
  {
    ssr: false,
    loading: () => <Skeleton className="h-[600px] w-full rounded-xl" />,
  }
);

// ============================================================
// Page
// ============================================================

export default function ScheduleNotificationsPage() {
  const [schedules, setSchedules] = useState<ScheduleNotification[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Dialog state
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedSchedule, setSelectedSchedule] =
    useState<ScheduleNotification | null>(null);
  const [defaultDate, setDefaultDate] = useState<string>("");

  // ── Fetch ─────────────────────────────────────────────────
  const fetchSchedules = useCallback(async () => {
    try {
      const { data } = await scheduleNotificationService.getAll();
      setSchedules(data);
    } catch {
      toast.error("ไม่สามารถโหลดข้อมูลนัดหมายได้");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSchedules();
  }, [fetchSchedules]);

  // ── Handlers ──────────────────────────────────────────────
  const openDialog = (
    schedule: ScheduleNotification | null = null,
    date = ""
  ) => {
    setSelectedSchedule(schedule);
    setDefaultDate(date);
    setDialogOpen(true);
  };

  const handleSave = async (data: ScheduleNotificationForm) => {
    await scheduleNotificationService.save(data);
    toast.success(data.id ? "แก้ไขนัดหมายสำเร็จ" : "สร้างนัดหมายสำเร็จ");
    await fetchSchedules();
  };

  const handleDelete = async (id: string) => {
    await scheduleNotificationService.destroy(id);
    toast.success("ลบนัดหมายสำเร็จ");
    await fetchSchedules();
  };

  // ── Render ────────────────────────────────────────────────
  if (isLoading) return <PageLoading fullScreen />;

  return (
    <div className="space-y-6">
      <PageHeader title="นัดหมาย" description="จัดการนัดหมายและแจ้งเตือนทางอีเมล">
        <Button onClick={() => openDialog()} size="lg">
          + สร้างนัด
        </Button>
      </PageHeader>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* ── สรุปรายการนัดหมาย (ซ้าย) ── */}
        <ScheduleListPanel
          schedules={schedules}
          onView={(s) => openDialog(s)}
          onDelete={handleDelete}
        />

        {/* ── Calendar (ขวา) ── */}
        <ContentCard className="lg:col-span-2">
          <ScheduleCalendar
            schedules={schedules}
            onDateClick={(dateStr) => openDialog(null, dateStr)}
            onEventClick={(s) => openDialog(s)}
          />
        </ContentCard>
      </div>

      <ScheduleFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        schedule={selectedSchedule}
        defaultDate={defaultDate}
        onSave={handleSave}
        onDelete={handleDelete}
      />
    </div>
  );
}
