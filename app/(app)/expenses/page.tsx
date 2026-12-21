import { Metadata } from "next";
import { ExpenseContent } from "@/components/expenses/expense-content";

const PAGE_TITLE = "จัดการรายจ่าย";
const PAGE_DESCRIPTION = "จัดการข้อมูลรายจ่ายทั้งหมดในระบบ";

export const metadata: Metadata = {
  title: PAGE_TITLE,
};

export default function ExpensesPage() {
  return <ExpenseContent title={PAGE_TITLE} description={PAGE_DESCRIPTION} />;
}
