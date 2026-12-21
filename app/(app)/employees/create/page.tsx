"use client";

import { useEffect, useState } from "react";
import { EmployeeForm } from "@/components/employees/employee-form";
import type { EmployeeFormOptions } from "@/types/employee-options";
import { PageLoading } from "@/components/shared/page-loading";
import { PageHeader } from "@/components/shared/page-header";
import { fetchEmployeeFormOptions } from "@/services/employee-options";

// ============================================================
// Create Employee Page
// Fetches all dropdown options before rendering the form.
// ============================================================

export default function CreateEmployeePage() {
  const [options, setOptions] = useState<EmployeeFormOptions | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchEmployeeFormOptions()
      .then(setOptions)
      .catch(() => {})
      .finally(() => setIsLoading(false));
  }, []);

  if (isLoading || !options) {
    return <PageLoading fullScreen />;
  }

  return (
    <div className="space-y-6">
      <PageHeader title="เพิ่มพนักงาน" description="กรอกข้อมูลพนักงานใหม่" />
      <EmployeeForm options={options} />
    </div>
  );
}
