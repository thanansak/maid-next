import { Metadata } from "next";
import { EmployeeContent } from "@/components/employees/employee-content";

const PAGE_TITLE = "จัดการพนักงาน";
const PAGE_DESCRIPTION = "จัดการข้อมูลพนักงานทั้งหมดในระบบ";

export const metadata: Metadata = {
  title: PAGE_TITLE,
};

export default function EmployeesPage() {
  return <EmployeeContent title={PAGE_TITLE} description={PAGE_DESCRIPTION} />;
}
