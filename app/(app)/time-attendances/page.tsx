import { Metadata } from "next";
import { TimeAttendanceContent } from "@/components/time-attendances/time-attendance-content";

const PAGE_TITLE = "เข้างาน";
const PAGE_DESCRIPTION = "จัดการข้อมูลการเข้างานของพนักงานทั้งหมดในระบบ";

export const metadata: Metadata = {
  title: PAGE_TITLE,
};

export default function TimeAttendancesPage() {
  return <TimeAttendanceContent title={PAGE_TITLE} description={PAGE_DESCRIPTION} />;
}
