"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/shared/page-header";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import {
  GroupEmployeeCard,
  type GroupedWorkAssignment,
} from "@/components/group-employees/group-employee-card";
import { GroupEmployeeManageDialog } from "@/components/group-employees/group-employee-form-dialog";
import { groupEmployeeService } from "@/services/group-employee";
import { workAssignmentService } from "@/services/work-assignment";
import { fetchGroupEmployeeFormOptions } from "@/services/group-employee-options";
import type { GroupEmployeeFormOptions } from "@/services/group-employee-options";
import type { GroupEmployeeData } from "@/types/group-employee";
import type { WorkAssignmentData } from "@/types/work-assignment";
import type { ComboboxOption, PageContentProps } from "@/types/shared";
import { TransferHistoryPanel } from "@/components/group-employees/transfer-history-panel";

// ============================================================
// Group Employee Content — Card Grid
// ============================================================

export function GroupEmployeeContent({
  title,
  description,
}: PageContentProps) {
  // ── Data ───────────────────────────────────────────────────
  const [groupEmployees, setGroupEmployees] = useState<GroupEmployeeData[]>([]);
  const [workAssignments, setWorkAssignments] = useState<WorkAssignmentData[]>(
    []
  );
  const [options, setOptions] = useState<GroupEmployeeFormOptions | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [historyRefreshKey, setHistoryRefreshKey] = useState(0);

  const fetchData = useCallback(async () => {
    try {
      const [geRes, waRes, opts] = await Promise.all([
        groupEmployeeService.getAll(),
        workAssignmentService.getAll(),
        fetchGroupEmployeeFormOptions(),
      ]);
      setGroupEmployees(geRes.data);
      setWorkAssignments(waRes.data);
      setOptions(opts);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // ── Merge: work assignments with their employee data ───────
  const groups: GroupedWorkAssignment[] = useMemo(() => {
    const empMap = new Map<
      string,
      { groupEmployeeId: string; employeeId: string; fullName: string }[]
    >();

    for (const ge of groupEmployees) {
      if (!empMap.has(ge.work_assignment_id)) {
        empMap.set(ge.work_assignment_id, []);
      }
      if (ge.employee) {
        empMap.get(ge.work_assignment_id)!.push({
          groupEmployeeId: ge.id,
          employeeId: ge.employee_id,
          fullName: `${ge.employee.first_name} ${ge.employee.last_name}`,
        });
      }
    }

    return workAssignments
      .map((wa) => {
        const cust = wa.property?.customer;
        return {
          workAssignmentId: wa.id,
          projectName:
            wa.property?.project_name ?? `สถานที่ #${wa.id.slice(0, 8)}`,
          customerName: cust ? `${cust.first_name} ${cust.last_name}` : "-",
          logoUrl: (wa.property as any)?.logo_url ?? null,
          headcount: wa.headcount,
          employees: empMap.get(wa.id) ?? [],
          employeeCount: empMap.get(wa.id)?.length ?? 0,
        };
      })
      .sort((a, b) => a.projectName.localeCompare(b.projectName, "th"));
  }, [workAssignments, groupEmployees]);

  // ── Search ─────────────────────────────────────────────────
  const [search, setSearch] = useState("");

  const filteredGroups = useMemo(() => {
    if (!search.trim()) return groups;
    const q = search.trim().toLowerCase();
    return groups.filter(
      (g) =>
        g.projectName.toLowerCase().includes(q) ||
        g.customerName.toLowerCase().includes(q) ||
        g.employees.some((e) => e.fullName.toLowerCase().includes(q))
    );
  }, [groups, search]);

  // ── All assigned employee IDs (across ALL work assignments) ─
  const allAssignedIds = useMemo(
    () => new Set(groupEmployees.map((ge) => ge.employee_id)),
    [groupEmployees]
  );

  // ── Manage dialog ──────────────────────────────────────────
  const [manageOpen, setManageOpen] = useState(false);
  const [activeWaId, setActiveWaId] = useState<string | null>(null);

  const handleManage = (workAssignmentId: string) => {
    setActiveWaId(workAssignmentId);
    setManageOpen(true);
  };

  // IDs of employees currently in the active work assignment
  const currentEmployeeIds = useMemo(() => {
    if (!activeWaId) return [];
    return groupEmployees
      .filter((ge) => ge.work_assignment_id === activeWaId)
      .map((ge) => ge.employee_id);
  }, [groupEmployees, activeWaId]);

  // Available options: unassigned + currently-in-this-card
  const availableOptions: ComboboxOption[] = useMemo(() => {
    if (!options) return [];
    const currentIds = new Set(currentEmployeeIds);
    return options.employees.filter(
      (emp) => currentIds.has(emp.value) || !allAssignedIds.has(emp.value)
    );
  }, [options, currentEmployeeIds, allAssignedIds]);

  const activeGroup = useMemo(() =>
    groups.find((g) => g.workAssignmentId === activeWaId),
    [groups, activeWaId]
  );

  const activeProjectName = activeGroup?.projectName ?? "";
  const activeMaxEmployees = activeGroup?.headcount ?? null;

  // ── Save handler ───────────────────────────────────────────
  const handleSave = async (newEmployeeIds: string[]) => {
    if (!activeWaId) return;

    const currentIds = new Set(currentEmployeeIds);
    const newIds = new Set(newEmployeeIds);

    // Remove employees no longer selected
    const toRemove = groupEmployees.filter(
      (ge) =>
        ge.work_assignment_id === activeWaId && !newIds.has(ge.employee_id)
    );
    for (const ge of toRemove) {
      await groupEmployeeService.delete(ge.id);
    }

    // Add newly selected employees
    const toAdd = newEmployeeIds.filter((id) => !currentIds.has(id));
    if (toAdd.length > 0) {
      await groupEmployeeService.create({
        work_assignment_id: activeWaId,
        employee_ids: toAdd,
      });
    }

    toast.success("บันทึกสำเร็จ");
    await fetchData();
    setHistoryRefreshKey((k) => k + 1);
  };

  // ── Render ─────────────────────────────────────────────────
  return (
    <div className="space-y-6">
      <PageHeader title={title} description={description}>
        <Input
          placeholder="ค้นหาโครงการหรือพนักงาน..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-xs"
        />
      </PageHeader>

      {/* 2-column layout: Cards (left) + History (right) */}
      <div className="flex flex-col gap-6 xl:flex-row">
        {/* ── Left: Card Grid ── */}
        <div className="min-w-0 flex-1">
          {isLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {Array.from({ length: 8 }, (_, i) => (
                <Skeleton key={i} className="h-64 w-full rounded-2xl" />
              ))}
            </div>
          ) : filteredGroups.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              {search.trim() ? "ไม่พบผลลัพธ์" : "ยังไม่มีข้อมูลสถานที่ปฏิบัติงาน"}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {filteredGroups.map((group) => (
                <GroupEmployeeCard
                  key={group.workAssignmentId}
                  group={group}
                  onManage={handleManage}
                />
              ))}
            </div>
          )}
        </div>

        {/* ── Right: Transfer History Panel (desktop only) ── */}
        <div className="hidden w-full shrink-0 xl:block xl:w-80">
          <TransferHistoryPanel refreshKey={historyRefreshKey} />
        </div>
      </div>

      {/* ── Mobile: Floating History Drawer Button ── */}
      <div className="fixed bottom-6 right-6 z-50 xl:hidden">
        <Drawer direction="right">
          <DrawerTrigger asChild>
            <Button size="icon" className="h-12 w-12 rounded-full shadow-lg">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-5 w-5"
              >
                <path d="M12 8v4l3 3" />
                <circle cx="12" cy="12" r="10" />
              </svg>
              <span className="sr-only">ประวัติการเปลี่ยนกลุ่ม</span>
            </Button>
          </DrawerTrigger>
          <DrawerContent>
            <DrawerHeader className="border-b">
              <DrawerTitle>ประวัติการเปลี่ยนกลุ่ม</DrawerTitle>
            </DrawerHeader>
            <div className="flex-1 overflow-y-auto">
              <TransferHistoryPanel refreshKey={historyRefreshKey} variant="plain" />
            </div>
          </DrawerContent>
        </Drawer>
      </div>

      <GroupEmployeeManageDialog
        open={manageOpen}
        onOpenChange={setManageOpen}
        projectName={activeProjectName}
        currentEmployeeIds={currentEmployeeIds}
        availableOptions={availableOptions}
        maxEmployees={activeMaxEmployees}
        onSave={handleSave}
      />
    </div>
  );
}
