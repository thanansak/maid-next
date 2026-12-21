"use client";

import { useEffect, useState, useCallback } from "react";
import { toast } from "sonner";
import { financialReportService } from "@/services/financial-report";
import { PageHeader } from "@/components/shared/page-header";
import { ContentTabs, type ContentTabItem } from "@/components/shared/content-tabs";
import { PageLoading } from "@/components/shared/page-loading";
import { FinancialReportExecutiveTab } from "@/components/financial-reports/financial-report-executive-tab";
import { FinancialReportLedgerTab } from "@/components/financial-reports/financial-report-ledger-tab";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { FinancialReportData } from "@/types/financial-report";
import type { PageContentProps } from "@/types/shared";

// ============================================================
// Year Selector
// ============================================================

function YearSelector({
  year,
  onYearChange,
}: {
  year: number;
  onYearChange: (y: number) => void;
}) {
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 3 }, (_, i) => currentYear - i);

  return (
    <div className="flex items-center gap-2">
      <span className="text-sm text-muted-foreground whitespace-nowrap">ปี:</span>
      <Select
        value={String(year)}
        onValueChange={(v) => onYearChange(Number(v))}
      >
        <SelectTrigger className="w-[100px] h-9">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {years.map((y) => (
            <SelectItem key={y} value={String(y)}>
              {y}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

// ============================================================
// Report Content
// ============================================================

export function FinancialReportContent({ title, description }: PageContentProps) {
  const [year, setYear] = useState(new Date().getFullYear());
  const [data, setData] = useState<FinancialReportData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchData = useCallback(async (y: number) => {
    setIsLoading(true);
    try {
      const res = await financialReportService.getAll(y);
      setData(res.data);
    } catch {
      toast.error("โหลดข้อมูลรายงานไม่สำเร็จ");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData(year);
  }, [year, fetchData]);

  const handleYearChange = (y: number) => {
    setYear(y);
  };

  if (isLoading || !data) {
    return (
      <div className="space-y-6">
        <PageHeader title={title} description={description} />
        <PageLoading fullScreen />
      </div>
    );
  }

  const tabs: ContentTabItem[] = [
    {
      value: "executive",
      label: "แผงควบคุม (Executive)",
      content: <FinancialReportExecutiveTab data={data} />,
    },
    {
      value: "ledger",
      label: "รายการทั้งหมด",
      content: <FinancialReportLedgerTab incomes={data.incomes} expenses={data.expenses} year={year} />,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title={title} description={description}>
        <YearSelector year={year} onYearChange={handleYearChange} />
      </PageHeader>

      <ContentTabs tabs={tabs} hashSync />
    </div>
  );
}
