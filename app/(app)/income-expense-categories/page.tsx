import { Metadata } from "next";
import { IncomeExpenseCategoryContent } from "@/components/income-expense-categories/income-expense-category-content";

const PAGE_TITLE = "จัดการหมวดหมู่รายรับ-รายจ่าย";
const PAGE_DESCRIPTION = "จัดการแผนผังหมวดหมู่รายรับ-รายจ่ายทั้งหมดในระบบ";

export const metadata: Metadata = {
  title: PAGE_TITLE,
};

export default function IncomeExpenseCategoriesPage() {
  return (
    <IncomeExpenseCategoryContent
      title={PAGE_TITLE}
      description={PAGE_DESCRIPTION}
    />
  );
}
