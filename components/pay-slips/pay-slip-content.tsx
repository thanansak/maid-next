"use client";

import { useState, useMemo, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { ContentCard } from "@/components/shared/content-card";
import { ContentTabs } from "@/components/shared/content-tabs";
import { EmployeePayrollCard } from "@/components/pay-slips/employee-payroll-card";
import { BatchPayrollContent } from "@/components/pay-slips/batch-payroll-content";
import { PageLoading } from "@/components/shared/page-loading";
import { PageHeader } from "@/components/shared/page-header";
import api from "@/lib/axios";
import type { PageContentProps } from "@/types/shared";

// ============================================================
// Types
// ============================================================

interface EmployeeListItem {
  id: string;
  code?: string | null;
  first_name: string;
  last_name: string;
  avatar_url?: string | null;
  position_id?: string | null;
  work_location?: string | null;
  position?: { id: string; title: string } | null;
}

// ============================================================
// Employee Card Grid (Tab: รายคน)
// ============================================================

function EmployeeCardGrid() {
  const [employees, setEmployees] = useState<EmployeeListItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchText, setSearchText] = useState("");

  useEffect(() => {
    api
      .get("/api/employees")
      .then((res) => setEmployees(res.data as EmployeeListItem[]))
      .catch(() => {})
      .finally(() => setIsLoading(false));
  }, []);

  const filteredEmployees = useMemo(() => {
    if (!searchText.trim()) return employees;
    const q = searchText.toLowerCase();
    return employees.filter(
      (e) =>
        e.first_name?.toLowerCase().includes(q) ||
        e.last_name?.toLowerCase().includes(q) ||
        e.code?.toLowerCase().includes(q) ||
        e.work_location?.toLowerCase().includes(q),
    );
  }, [employees, searchText]);

  if (isLoading) return <PageLoading />;

  return (
    <div className="space-y-4 pt-4">
      <ContentCard>
        {/* Search */}
        <div className="mb-6">
          <Input
            placeholder="ค้นหาชื่อ, รหัสพนักงาน, สถานที่..."
            className="h-10 max-w-md"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
          />
        </div>

        {/* Employee Grid */}
        {filteredEmployees.length === 0 ? (
          <div className="flex items-center justify-center py-16 text-muted-foreground">
            {searchText ? "ไม่พบพนักงานที่ค้นหา" : "ไม่มีข้อมูลพนักงาน"}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {filteredEmployees.map((emp) => (
              <EmployeePayrollCard
                key={emp.id}
                id={emp.id}
                code={emp.code}
                firstName={emp.first_name}
                lastName={emp.last_name}
                avatarUrl={emp.avatar_url}
                position={emp.position?.title ?? null}
                workLocation={emp.work_location}
              />
            ))}
          </div>
        )}

        {/* Count badge */}
        <div className="mt-4 text-xs text-muted-foreground">
          แสดง {filteredEmployees.length} จาก {employees.length} คน
        </div>
      </ContentCard>
    </div>
  );
}

// ============================================================
// PaySlip Content — Tabbed: รายคน | Batch
// ============================================================

export function PaySlipContent({ title, description }: PageContentProps) {
  return (
    <div className="space-y-6 min-w-0">
      <PageHeader title={title} description={description} />

      <ContentTabs
        hashSync
        tabs={[
          {
            value: "batch",
            label: "ตาราง (Batch)",
            content: <BatchPayrollContent />,
          },
          {
            value: "individual",
            label: "รายคน",
            content: <EmployeeCardGrid />,
          },
        ]}
      />
    </div>
  );
}
