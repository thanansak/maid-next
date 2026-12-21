import { Metadata } from "next";
import { PublicHolidayContent } from "@/components/public-holidays/public-holiday-content";

const PAGE_TITLE = "จัดการวันหยุดนักขัตฤกษ์";
const PAGE_DESCRIPTION = "จัดการวันหยุดนักขัตฤกษ์ทั้งหมดในระบบ";

export const metadata: Metadata = {
  title: PAGE_TITLE,
};

export default function PublicHolidaysPage() {
  return <PublicHolidayContent title={PAGE_TITLE} description={PAGE_DESCRIPTION} />;
}
