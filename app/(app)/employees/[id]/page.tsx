"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { EmployeeDetailView } from "@/components/employees/employee-detail-view";
import { EmployeeContractsTab } from "@/components/employees/employee-contracts-tab";
import { EmployeeSalariesTab } from "@/components/employees/employee-salaries-tab";
import { ContentTabs } from "@/components/shared/content-tabs";
import { Button } from "@/components/ui/button";
import { employeeService } from "@/services/employee";
import { fetchEmployeeFormOptions } from "@/services/employee-options";
import { PageLoading } from "@/components/shared/page-loading";
import { PageHeader } from "@/components/shared/page-header";
import { usePermission } from "@/hooks/use-permission";
import type { EmployeeData } from "@/types/employee";
import type { EmployeeFormOptions } from "@/types/employee-options";

// ============================================================
// View Employee Page (Read-Only Profile View)
// ============================================================

export default function ViewEmployeePage() {
  const params = useParams();
  const router = useRouter();
  const { can } = usePermission();
  const id = params?.id as string;

  const [employee, setEmployee] = useState<EmployeeData | null>(null);
  const [options, setOptions] = useState<EmployeeFormOptions | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!id) return;

    Promise.all([employeeService.getOne(id), fetchEmployeeFormOptions()])
      .then(([emp, opts]) => {
        setEmployee(emp.data);
        setOptions(opts);
      })
      .catch(() => setNotFound(true))
      .finally(() => setIsLoading(false));
  }, [id]);

  if (isLoading) {
    return <PageLoading fullScreen />;
  }

  if (notFound || !employee || !options) {
    return (
      <div className="flex items-center justify-center h-64 text-destructive">
        ไม่พบข้อมูลพนักงาน
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader title="ข้อมูลพนักงาน" description={`${employee.first_name} ${employee.last_name}`}>
        {can("employees.edit") && (
          <Button onClick={() => router.push(`/employees/${id}/edit`)}>
            แก้ไขข้อมูล
          </Button>
        )}
      </PageHeader>

      <ContentTabs
        hashSync
        tabs={[
          {
            value: "general",
            label: "ข้อมูลทั่วไป",
            content: (
              <EmployeeDetailView employee={employee} options={options} />
            ),
          },
          {
            value: "contracts",
            label: "สัญญาจ้าง",
            content: (
              <EmployeeContractsTab
                employeeId={employee.id}
                initialContracts={employee.contracts}
                employeeTypeOptions={options.employeeTypes}
                contractStatusOptions={options.contractStatuses}
                readOnly
              />
            ),
          },
          {
            value: "salaries",
            label: "ประวัติเงินเดือน",
            content: (
              <EmployeeSalariesTab
                employeeId={employee.id}
                initialSalaries={employee.salaries}
                readOnly
              />
            ),
          },
        ]}
      />
    </div>
  );
}
