import { Metadata } from "next";
import { GroupEmployeeContent } from "@/components/group-employees/group-employee-content";

const PAGE_TITLE = "กลุ่มพนักงาน";
const PAGE_DESCRIPTION = "จัดการกลุ่มพนักงานในแต่ละสถานที่ปฏิบัติงาน";

export const metadata: Metadata = {
  title: PAGE_TITLE,
};

export default function GroupEmployeesPage() {
  return <GroupEmployeeContent title={PAGE_TITLE} description={PAGE_DESCRIPTION} />;
}
