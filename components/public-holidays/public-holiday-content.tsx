"use client";

import { useState, useMemo, useEffect, useCallback } from "react";
import { CalendarDays, Table2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { DataTable } from "@/components/shared/data-table";
import { SortableDataTable } from "@/components/shared/sortable-data-table";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { PageHeader } from "@/components/shared/page-header";
import { getPublicHolidayColumns } from "@/components/public-holidays/public-holiday-columns";
import { PublicHolidayFormDialog } from "@/components/public-holidays/public-holiday-form-dialog";
import { PublicHolidayCalendar } from "@/components/public-holidays/public-holiday-calendar";
import { publicHolidayService } from "@/services/public-holiday";
import { useCrud } from "@/hooks/use-crud";
import { usePermission } from "@/hooks/use-permission";
import type { PublicHolidayData, PublicHolidayFormData } from "@/types/public-holiday";
import type { PageContentProps } from "@/types/shared";

// ============================================================
// Constants & Helpers
// ============================================================

type ViewMode = "table" | "calendar";

const VIEW_MODE_KEY = "publicHoliday_viewMode";
const CURRENT_BUDDHIST_YEAR = new Date().getFullYear() + 543;

const YEAR_OPTIONS = Array.from({ length: 5 }, (_, i) => {
  const by = CURRENT_BUDDHIST_YEAR - 2 + i;
  return { value: String(by), label: `พ.ศ. ${by}` };
});

function getStoredViewMode(): ViewMode {
  if (typeof window === "undefined") return "table";
  return localStorage.getItem(VIEW_MODE_KEY) === "calendar" ? "calendar" : "table";
}

// ============================================================
// Sub-components
// ============================================================

function ViewToggle({
  viewMode,
  onChange,
}: {
  viewMode: ViewMode;
  onChange: (mode: ViewMode) => void;
}) {
  return (
    <div className="flex items-center gap-0.5 rounded-lg border bg-muted p-0.5">
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant={viewMode === "calendar" ? "default" : "ghost"}
            size="icon"
            className="size-8"
            onClick={() => onChange("calendar")}
          >
            <CalendarDays className="h-4 w-4" />
          </Button>
        </TooltipTrigger>
        <TooltipContent>มุมมองปฏิทิน</TooltipContent>
      </Tooltip>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant={viewMode === "table" ? "default" : "ghost"}
            size="icon"
            className="size-8"
            onClick={() => onChange("table")}
          >
            <Table2 className="h-4 w-4" />
          </Button>
        </TooltipTrigger>
        <TooltipContent>มุมมองตาราง</TooltipContent>
      </Tooltip>
    </div>
  );
}

function YearSelector({
  value,
  onChange,
}: {
  value: string;
  onChange: (year: string) => void;
}) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="w-[130px]">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {YEAR_OPTIONS.map((opt) => (
          <SelectItem key={opt.value} value={opt.value}>
            {opt.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

// ============================================================
// Main Component
// ============================================================

export function PublicHolidayContent({ title, description }: PageContentProps) {
  const { can } = usePermission();
  const {
    items: publicHolidays,
    isLoading,
    dialogOpen,
    setDialogOpen,
    editing,
    handleCreate,
    handleEdit,
    handleSubmit,
    deleteTarget,
    handleDeleteClick,
    clearDeleteTarget,
    handleDeleteConfirm,
    handleSort,
    handlePublish,
  } = useCrud<PublicHolidayData, PublicHolidayFormData>({ service: publicHolidayService });

  const [viewMode, setViewMode] = useState<ViewMode>(getStoredViewMode);
  const [selectedYear, setSelectedYear] = useState(String(CURRENT_BUDDHIST_YEAR));
  const [defaultStartDate, setDefaultStartDate] = useState<string | null>(null);

  // Persist view mode to localStorage
  useEffect(() => {
    localStorage.setItem(VIEW_MODE_KEY, viewMode);
  }, [viewMode]);

  const calendarYear = Number(selectedYear) - 543;

  const filteredHolidays = useMemo(
    () => publicHolidays.filter((h) => h.year === selectedYear),
    [publicHolidays, selectedYear],
  );

  const columns = getPublicHolidayColumns({
    onEdit: handleEdit,
    onDelete: handleDeleteClick,
    onPublish: handlePublish,
    canEdit: can("public_holidays.edit"),
  });

  const handleCalendarDayClick = useCallback(
    (dateISO: string) => {
      setDefaultStartDate(dateISO);
      handleCreate();
    },
    [handleCreate],
  );

  const handleDialogClose = useCallback(
    (open: boolean) => {
      setDialogOpen(open);
      if (!open) setDefaultStartDate(null);
    },
    [setDialogOpen],
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <PageHeader title={title} description={description}>
        <div className="flex items-center gap-2">
          <ViewToggle viewMode={viewMode} onChange={setViewMode} />
          {viewMode === "calendar" && (
            <YearSelector value={selectedYear} onChange={setSelectedYear} />
          )}
          {can("public_holidays.create") && (
            <Button onClick={handleCreate}>เพิ่มข้อมูล</Button>
          )}
        </div>
      </PageHeader>

      {/* Calendar View */}
      {viewMode === "calendar" && (
        <PublicHolidayCalendar
          holidays={filteredHolidays}
          year={calendarYear}
          onDayClick={can("public_holidays.create") ? handleCalendarDayClick : undefined}
          onHolidayClick={can("public_holidays.edit") ? handleEdit : undefined}
        />
      )}

      {/* Table View */}
      {viewMode === "table" && (
        <>
          {can("public_holidays.edit") ? (
            <SortableDataTable
              columns={columns}
              data={publicHolidays}
              loading={isLoading}
              searchable
              rowId={(row) => row.id}
              onReorder={(orderedIds) => handleSort(orderedIds)}
            />
          ) : (
            <DataTable
              columns={columns}
              data={publicHolidays}
              loading={isLoading}
              searchable
            />
          )}
        </>
      )}

      {/* Dialogs */}
      <PublicHolidayFormDialog
        open={dialogOpen}
        onOpenChange={handleDialogClose}
        publicHoliday={editing}
        onSubmit={handleSubmit}
        defaultStartDate={defaultStartDate}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && clearDeleteTarget()}
        title="ลบวันหยุดนักขัตฤกษ์"
        description={`คุณต้องการลบ "${deleteTarget?.title}" ใช่หรือไม่? การกระทำนี้ไม่สามารถย้อนกลับได้`}
        confirmLabel="ลบ"
        variant="destructive"
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
}
