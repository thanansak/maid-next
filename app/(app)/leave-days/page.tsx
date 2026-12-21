import { Metadata } from "next";
import { LeaveDayContent } from "@/components/leave-days/leave-day-content";

const PAGE_TITLE = "แจ้งลา";
const PAGE_DESCRIPTION = "จัดการรายการแจ้งลาของพนักงานทั้งหมดในระบบ";

export const metadata: Metadata = {
  title: PAGE_TITLE,
};

export default function LeaveDaysPage() {
  return <LeaveDayContent title={PAGE_TITLE} description={PAGE_DESCRIPTION} />;
}
