"use client";

import { Button } from "@/components/ui/button";
import { LogoCell } from "@/components/shared/logo-cell";
import { usePermission } from "@/hooks/use-permission";
import { formatCurrency } from "@/lib/format";
import { PencilIcon, PlusIcon, TrashIcon } from "lucide-react";
import type { CustomerData } from "@/types/customer";
import type { CustomerPropertyData } from "@/types/customer-property";

// ============================================================
// Types
// ============================================================

interface PropertySubTableProps {
  customer: CustomerData;
  onEditProperty: (property: CustomerPropertyData) => void;
  onDeleteProperty: (property: CustomerPropertyData) => void;
  onAddProperty: (customerId: string) => void;
}

// ============================================================
// Property Sub-Table (shown in expanded customer rows)
// ============================================================

export function PropertySubTable({
  customer,
  onEditProperty,
  onDeleteProperty,
  onAddProperty,
}: PropertySubTableProps) {
  const { can } = usePermission();
  const properties = customer.properties ?? [];

  return (
    <div className="bg-muted/30 px-12 py-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <h4 className="text-sm font-medium text-muted-foreground">
          โครงการของ {customer.first_name} {customer.last_name}
        </h4>
        {can("customer_properties.create") && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => onAddProperty(customer.id)}
          >
            <PlusIcon className="h-4 w-4 mr-1" />
            เพิ่มสถานที่
          </Button>
        )}
      </div>

      {/* Empty state */}
      {properties.length === 0 ? (
        <p className="text-sm text-muted-foreground py-2">ยังไม่มีโครงการ</p>
      ) : (
        <div className="rounded-lg border bg-background overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="px-4 py-2 text-left font-medium">โลโก้</th>
                <th className="px-4 py-2 text-left font-medium">ชื่อโครงการ</th>
                <th className="px-4 py-2 text-right font-medium">ค่าเบิกหัวหน้า</th>
                <th className="px-4 py-2 text-right font-medium">ค่าเบิกพนักงาน</th>
                <th className="px-4 py-2 text-center font-medium">จำนวนคน</th>
                <th className="px-4 py-2 text-center font-medium">จัดการ</th>
              </tr>
            </thead>
            <tbody>
              {properties.map((prop) => (
                <tr key={prop.id} className="border-b last:border-b-0">
                  <td className="px-4 py-2">
                    <LogoCell url={prop.logo_url} alt={prop.project_name ?? "logo"} />
                  </td>
                  <td className="px-4 py-2 font-medium">
                    {prop.project_name ?? "-"}
                  </td>
                  <td className="px-4 py-2 text-right">
                    {prop.supervisor_wage != null
                      ? formatCurrency(prop.supervisor_wage)
                      : "-"}
                  </td>
                  <td className="px-4 py-2 text-right">
                    {prop.employee_wage != null
                      ? formatCurrency(prop.employee_wage)
                      : "-"}
                  </td>
                  <td className="px-4 py-2 text-center">
                    {prop.headcount != null ? `${prop.headcount} คน` : "-"}
                  </td>
                  <td className="px-4 py-2">
                    <div className="flex items-center justify-center gap-1">
                      {can("customer_properties.edit") && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          onClick={() => onEditProperty(prop)}
                        >
                          <PencilIcon className="h-3.5 w-3.5" />
                        </Button>
                      )}
                      {can("customer_properties.delete") && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-destructive hover:text-destructive"
                          onClick={() => onDeleteProperty(prop)}
                        >
                          <TrashIcon className="h-3.5 w-3.5" />
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
