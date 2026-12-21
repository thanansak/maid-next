"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchTransferHistories } from "@/services/group-employee-transfer-history";
import type {
  TransferHistoryData,
  TransferAction,
} from "@/types/group-employee-transfer-history";

// ============================================================
// Helpers
// ============================================================

const ACTION_CONFIG: Record<
  TransferAction,
  { label: string; variant: "default" | "secondary" | "destructive" }
> = {
  assigned: { label: "เพิ่มเข้ากลุ่ม", variant: "default" },
  removed: { label: "ลบออกจากกลุ่ม", variant: "destructive" },
  transferred: { label: "ย้ายกลุ่ม", variant: "secondary" },
};

function getProjectName(
  wa: TransferHistoryData["from_work_assignment"],
): string {
  return wa?.property?.project_name ?? "ไม่ทราบ";
}

function formatRelativeTime(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "เมื่อสักครู่";
  if (mins < 60) return `${mins} นาทีที่แล้ว`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} ชม.ที่แล้ว`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} วันที่แล้ว`;
  return new Date(dateStr).toLocaleDateString("th-TH", {
    day: "numeric",
    month: "short",
    year: "2-digit",
  });
}

// ============================================================
// Component
// ============================================================

interface TransferHistoryPanelProps {
  /** Increment to trigger a refetch */
  refreshKey?: number;
  /** 'card' = wrapped in Card (desktop), 'plain' = no wrapper (drawer) */
  variant?: "card" | "plain";
}

export function TransferHistoryPanel({
  refreshKey = 0,
  variant = "card",
}: TransferHistoryPanelProps) {
  const [histories, setHistories] = useState<TransferHistoryData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");

  const loadData = useCallback(async () => {
    try {
      const data = await fetchTransferHistories(20);
      setHistories(data);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData, refreshKey]);

  const filtered = useMemo(() => {
    if (!search.trim()) return histories;
    const q = search.trim().toLowerCase();
    return histories.filter((h) => {
      const empName = h.employee
        ? `${h.employee.first_name} ${h.employee.last_name}`.toLowerCase()
        : "";
      const fromProject = getProjectName(h.from_work_assignment).toLowerCase();
      const toProject = getProjectName(h.to_work_assignment).toLowerCase();
      return (
        empName.includes(q) || fromProject.includes(q) || toProject.includes(q)
      );
    });
  }, [histories, search]);

  const searchInput = (
    <div className="px-4 pt-3 pb-2">
      <Input
        placeholder="ค้นหาชื่อพนักงานหรือโครงการ..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="h-8 text-xs"
      />
    </div>
  );

  const historyList = (
    <div className="space-y-0 px-4 pb-4">
      {isLoading ? (
        Array.from({ length: 5 }, (_, i) => (
          <div key={i} className="flex gap-3 py-3">
            <Skeleton className="h-8 w-8 shrink-0 rounded-full" />
            <div className="flex-1 space-y-1.5">
              <Skeleton className="h-3.5 w-3/4" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          </div>
        ))
      ) : filtered.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">
          {search.trim() ? "ไม่พบผลลัพธ์" : "ยังไม่มีประวัติ"}
        </p>
      ) : (
        filtered.map((h) => {
          const config = ACTION_CONFIG[h.action];
          const empName = h.employee
            ? `${h.employee.first_name} ${h.employee.last_name}`
            : "ไม่ทราบ";

          return (
            <div key={h.id} className="flex gap-3 border-b py-3 last:border-0">
              {/* Timeline dot */}
              <div className="mt-1 flex shrink-0 flex-col items-center">
                <div
                  className={`h-2.5 w-2.5 rounded-full ${
                    h.action === "assigned"
                      ? "bg-emerald-500"
                      : h.action === "removed"
                        ? "bg-red-500"
                        : "bg-blue-500"
                  }`}
                />
              </div>

              {/* Content */}
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center gap-2">
                  <span className="truncate text-sm font-medium">
                    {empName}
                  </span>
                  <Badge
                    variant={config.variant}
                    className="shrink-0 text-[10px]"
                  >
                    {config.label}
                  </Badge>
                </div>

                {/* From → To */}
                <p className="text-xs text-muted-foreground">
                  {h.action === "assigned" && (
                    <>
                      เข้ากลุ่ม{" "}
                      <span className="font-medium text-foreground">
                        {getProjectName(h.to_work_assignment)}
                      </span>
                    </>
                  )}
                  {h.action === "removed" && (
                    <>
                      ออกจาก{" "}
                      <span className="font-medium text-foreground">
                        {getProjectName(h.from_work_assignment)}
                      </span>
                    </>
                  )}
                  {h.action === "transferred" && (
                    <>
                      <span className="font-medium text-foreground">
                        {getProjectName(h.from_work_assignment)}
                      </span>
                      {" → "}
                      <span className="font-medium text-foreground">
                        {getProjectName(h.to_work_assignment)}
                      </span>
                    </>
                  )}
                </p>

                {/* Meta: who + when */}
                <p className="text-[11px] text-muted-foreground">
                  {h.performed_by_user && (
                    <>โดย {h.performed_by_user.name} · </>
                  )}
                  {new Date(h.created_at).toLocaleDateString("th-TH", {
                    day: "numeric",
                    month: "short",
                    year: "2-digit",
                  })}{" "}
                  ({formatRelativeTime(h.created_at)})
                </p>
              </div>
            </div>
          );
        })
      )}
    </div>
  );

  // Plain mode: no Card wrapper (for use inside Drawer)
  if (variant === "plain") {
    return (
      <>
        {searchInput}
        {historyList}
      </>
    );
  }

  // Card mode: wrapped in a Card (for desktop sidebar)
  return (
    <Card className="h-fit">
      <CardHeader className="gap-3">
        <CardTitle className="text-base">ประวัติการเปลี่ยนกลุ่ม</CardTitle>
        <CardDescription>การเปลี่ยนแปลงล่าสุด</CardDescription>
        <Input
          placeholder="ค้นหาชื่อพนักงานหรือโครงการ..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="h-8 text-xs"
        />
      </CardHeader>
      <CardContent className="p-0">
        <ScrollArea className="h-[calc(100vh-320px)] min-h-[300px]">
          {historyList}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
