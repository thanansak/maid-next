"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { toast } from "sonner";
import { dashboardService } from "@/services/dashboard";
import { StatCard } from "@/components/dashboard/stat-card";
import { IncomeExpenseChart } from "@/components/dashboard/income-expense-chart";
import { ContractStatusChart } from "@/components/dashboard/contract-status-chart";
import { IncomeCategoryChart } from "@/components/dashboard/income-category-chart";
import { UpcomingSchedules } from "@/components/dashboard/upcoming-schedules";
import { StaggerFadeIn } from "@/components/shared/stagger-fade-in";
import { Skeleton } from "@/components/ui/skeleton";
import type { DashboardData } from "@/types/dashboard";

// ============================================================
// Loading Skeleton
// ============================================================

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      {/* Stat cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-[120px] rounded-xl" />
        ))}
      </div>
      {/* Charts */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Skeleton className="h-[380px] rounded-xl lg:col-span-2" />
        <Skeleton className="h-[380px] rounded-xl" />
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <Skeleton className="h-[380px] rounded-xl" />
        <Skeleton className="h-[380px] rounded-xl lg:col-span-2" />
      </div>
    </div>
  );
}

// ============================================================
// Custom hook — refetch + replay animation on every navigation
// ============================================================

function useDashboardData() {
  const pathname = usePathname();
  const [data, setData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [chartKey, setChartKey] = useState(0);
  const prevPathname = useRef(pathname);

  useEffect(() => {
    // If the user navigated away and came back, reset to loading state
    // so the skeleton → content transition replays all animations.
    const isRevisit = prevPathname.current !== pathname;
    prevPathname.current = pathname;

    if (isRevisit) {
      setData(null);
      setIsLoading(true);
    }

    let cancelled = false;

    async function fetchData() {
      try {
        const res = await dashboardService.getAll();
        if (cancelled) return;
        // React batches these together → single render: skeleton → content
        setData(res.data);
        setChartKey((k) => k + 1);
      } catch {
        if (!cancelled) toast.error("โหลดข้อมูล Dashboard ไม่สำเร็จ");
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    fetchData();
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  return { data, isLoading, chartKey };
}

// ============================================================
// Page Content
// ============================================================

export function DashboardContent() {
  const { data, isLoading, chartKey } = useDashboardData();

  if (isLoading || !data) return <DashboardSkeleton />;

  return (
    <div className="space-y-6">
      {/* ── Row 1: Stat Cards ── */}
      <StaggerFadeIn key={`stats-${chartKey}`} index={0} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="รายรับเดือนนี้"
          data={data.stats.income}
          color="#10b981"
          prefix="฿"
        />
        <StatCard
          title="รายจ่ายเดือนนี้"
          data={data.stats.expense}
          color="#f43f5e"
          prefix="฿"
        />
        <StatCard
          title="กำไรสุทธิ"
          data={data.stats.profit}
          color="#3b82f6"
          prefix="฿"
        />
        <StatCard
          title="พนักงานทั้งหมด"
          data={data.stats.employees}
          color="#8b5cf6"
          suffix=" คน"
          isInteger
        />
      </StaggerFadeIn>

      {/* ── Row 2: Area Chart + Bar Chart ── */}
      <StaggerFadeIn key={`charts-${chartKey}`} index={1} className="grid gap-4 lg:grid-cols-3">
        <div className="min-w-0 lg:col-span-2">
          <IncomeExpenseChart data={data.monthly_chart} />
        </div>
        <div className="min-w-0">
          <ContractStatusChart data={data.contract_by_status} />
        </div>
      </StaggerFadeIn>

      {/* ── Row 3: Donut Chart + Upcoming Schedules ── */}
      <StaggerFadeIn key={`donut-${chartKey}`} index={2} className="grid gap-4 lg:grid-cols-3">
        <div className="min-w-0">
          <IncomeCategoryChart data={data.income_by_category} />
        </div>
        <div className="min-w-0 lg:col-span-2">
          <UpcomingSchedules data={data.upcoming_schedules} />
        </div>
      </StaggerFadeIn>
    </div>
  );
}
