"use client";

import { useEffect, useState } from "react";
import { DataTable } from "@/components/shared/data-table";
import { customerContractService } from "@/services/customer-contract";
import { customerPropertyService } from "@/services/customer-property";
import type { CustomerContractData } from "@/types/customer-contract";
import type { CustomerPropertyData } from "@/types/customer-property";
import { CONTRACT_STATUS_OPTIONS } from "@/types/customer-contract";

// ============================================================
// Thai date formatter
// ============================================================

const thDateFmt = new Intl.DateTimeFormat("th-TH", {
  day:      "numeric",
  month:    "short",
  year:     "numeric",
  calendar: "gregory",
});

function formatThaiDate(dateStr?: string | null): string {
  if (!dateStr) return "-";
  const d = new Date(dateStr);
  return isNaN(d.getTime()) ? dateStr : thDateFmt.format(d);
}

function getStatusLabel(status?: string): string {
  return CONTRACT_STATUS_OPTIONS.find((o) => o.value === status)?.label ?? status ?? "-";
}

// ============================================================
// Props
// ============================================================

interface CustomerContractsTabProps {
  customerId: string;
}

// ============================================================
// Component
// ============================================================

export function CustomerContractsTab({ customerId }: CustomerContractsTabProps) {
  const [contracts,   setContracts]   = useState<CustomerContractData[]>([]);
  const [properties,  setProperties]  = useState<CustomerPropertyData[]>([]);
  const [isLoading,   setIsLoading]   = useState(true);

  useEffect(() => {
    setIsLoading(true);
    Promise.all([
      customerContractService.getAll(),
      customerPropertyService.getAll(),
    ])
      .then(([contractsRes, propertiesRes]) => {
        const allContracts   = contractsRes.data  as CustomerContractData[];
        const allProperties  = propertiesRes.data as CustomerPropertyData[];

        // Build set of property ids belonging to this customer
        const myPropertyIds = new Set(
          allProperties
            .filter((p) => p.customer_id === customerId)
            .map((p) => p.id)
        );

        // Filter contracts that belong to this customer's properties
        setContracts(allContracts.filter((c) => myPropertyIds.has(c.property_id)));
        setProperties(allProperties);
      })
      .finally(() => setIsLoading(false));
  }, [customerId]);

  // propertyMap
  const propertyMap = Object.fromEntries(
    properties.map((p) => [
      p.id,
      p.project_name ?? (`${p.house_no ?? ""} ${p.district ?? ""}`.trim() || p.id),
    ])
  );

  return (
    <div className="space-y-4">
      {isLoading ? (
        <p className="text-sm text-muted-foreground">กำลังโหลด...</p>
      ) : contracts.length === 0 ? (
        <p className="text-sm text-muted-foreground py-6 text-center">ไม่มีสัญญาจ้างในขณะนี้</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border">
          <table className="w-full text-sm">
            <thead className="bg-muted/50">
              <tr>
                <th className="px-4 py-3 text-left font-medium">ไฟล์สัญญา</th>
                <th className="px-4 py-3 text-left font-medium">รหัสสัญญา</th>
                <th className="px-4 py-3 text-left font-medium">ชื่อโครงการ</th>
                <th className="px-4 py-3 text-left font-medium">สถานที่</th>
                <th className="px-4 py-3 text-left font-medium">วันที่เริ่ม</th>
                <th className="px-4 py-3 text-left font-medium">วันที่สิ้นสุด</th>
                <th className="px-4 py-3 text-left font-medium">รอบสัญญา</th>
                <th className="px-4 py-3 text-left font-medium">วันทำงาน</th>
                <th className="px-4 py-3 text-left font-medium">สถานะ</th>
              </tr>
            </thead>
            <tbody>
              {contracts.map((c) => (
                <tr key={c.id} className="border-t hover:bg-muted/20 transition-colors">
                  <td className="px-4 py-3">
                    {c.contract_url ? (
                      <a
                        href={c.contract_url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-primary underline underline-offset-2 hover:opacity-80 whitespace-nowrap"
                      >
                        ดูสัญญา
                      </a>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs">{c.code}</td>
                  <td className="px-4 py-3">{c.title ?? "-"}</td>
                  <td className="px-4 py-3">{propertyMap[c.property_id] ?? "-"}</td>
                  <td className="px-4 py-3 whitespace-nowrap">{formatThaiDate(c.start_date)}</td>
                  <td className="px-4 py-3 whitespace-nowrap">{formatThaiDate(c.end_date)}</td>
                  <td className="px-4 py-3">รอบที่ {c.renewal}</td>
                  <td className="px-4 py-3">{c.working_day != null ? `${c.working_day} วัน` : "-"}</td>
                  <td className="px-4 py-3">
                    <span
                      className={
                        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium " +
                        (({
                          active:          "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
                          waiting_renewal: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
                          expire:          "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400",
                          cancel:          "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
                        } as Record<string, string>)[c.status ?? "active"] ?? "bg-muted text-muted-foreground")
                      }
                    >
                      {getStatusLabel(c.status)}
                    </span>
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
