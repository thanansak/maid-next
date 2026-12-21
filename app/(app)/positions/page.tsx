import { Metadata } from "next";
import { PositionContent } from "@/components/positions/position-content";

const PAGE_TITLE = "จัดการตำแหน่ง";
const PAGE_DESCRIPTION = "จัดการตำแหน่งทั้งหมดในระบบ";

export const metadata: Metadata = {
  title: PAGE_TITLE,
};

export default function PositionsPage() {
  return <PositionContent title={PAGE_TITLE} description={PAGE_DESCRIPTION} />;
}
