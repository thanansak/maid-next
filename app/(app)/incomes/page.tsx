import { Metadata } from "next";
import { IncomeContent } from "@/components/incomes/income-content";

const PAGE_TITLE = "จัดการรายรับ";
const PAGE_DESCRIPTION = "จัดการข้อมูลรายรับทั้งหมดในระบบ";

export const metadata: Metadata = {
  title: PAGE_TITLE,
};

export default function IncomesPage() {
  return <IncomeContent title={PAGE_TITLE} description={PAGE_DESCRIPTION} />;
}
