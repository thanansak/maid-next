import { Metadata } from "next";
import { FinancialReportContent } from "@/components/financial-reports/financial-report-content";

export const metadata: Metadata = {
  title: "สรุปรายรับ-รายจ่าย",
};

export default function FinancialReportsPage() {
  return (
    <FinancialReportContent
      title="สรุปรายรับ-รายจ่าย"
      description="ดูภาพรวมและค้นหารายการทางการเงินทั้งหมดของระบบ"
    />
  );
}
