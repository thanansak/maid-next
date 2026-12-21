"use client";

import { useMemo } from "react";
import { ContentCard } from "@/components/shared/content-card";
import type { ScheduleNotification } from "@/types/schedule-notification";
import { groupByDate } from "./schedule-utils";
import { ScheduleItem } from "./schedule-item";

// ============================================================
// Types
// ============================================================

interface ScheduleListPanelProps {
  schedules: ScheduleNotification[];
  onView: (schedule: ScheduleNotification) => void;
  onDelete: (id: string) => void;
}

// ============================================================
// Component — สรุปรายการนัดหมายจัดกลุ่มตามวันที่
// ============================================================

export function ScheduleListPanel({
  schedules,
  onView,
  onDelete,
}: ScheduleListPanelProps) {
  const dateGroups = useMemo(() => groupByDate(schedules), [schedules]);

  return (
    <ContentCard
      title="สรุปรายการนัดหมาย"
      description={`${schedules.length} รายการ`}
    >
      {dateGroups.length === 0 ? (
        <p className="text-sm text-muted-foreground py-4 text-center">
          ยังไม่มีนัดหมาย
        </p>
      ) : (
        <div className="space-y-4 max-h-[600px] overflow-y-auto pr-1">
          {dateGroups.map((group) => (
            <div key={group.dateKey}>
              {/* ── Date header ── */}
              <div className="flex items-center gap-2 mb-2">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                  {group.label}
                </p>
                {group.isToday && (
                  <span className="text-[10px] font-semibold bg-primary text-primary-foreground px-1.5 py-0.5 rounded-full">
                    วันนี้
                  </span>
                )}
              </div>

              {/* ── Items ── */}
              <div className="space-y-2">
                {group.items.map((s, i) => (
                  <ScheduleItem
                    key={s.id}
                    schedule={s}
                    colorIndex={i}
                    onView={onView}
                    onDelete={onDelete}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </ContentCard>
  );
}
