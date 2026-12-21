import { Metadata } from "next";
import { LeaveTypeContent } from "@/components/leave-types/leave-type-content";

const PAGE_TITLE = "จัดการประเภทการลา";
const PAGE_DESCRIPTION = "จัดการประเภทการลาทั้งหมดในระบบ";

export const metadata: Metadata = {
  title: PAGE_TITLE,
};

export default function LeaveTypesPage() {
  return <LeaveTypeContent title={PAGE_TITLE} description={PAGE_DESCRIPTION} />;
}
