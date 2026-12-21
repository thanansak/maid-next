import { Metadata } from "next";
import { PrefixContent } from "@/components/prefixes/prefix-content";

const PAGE_TITLE = "จัดการคำนำหน้าชื่อ";
const PAGE_DESCRIPTION = "จัดการคำนำหน้าชื่อทั้งหมดในระบบ";

export const metadata: Metadata = {
  title: PAGE_TITLE,
};

export default function PrefixesPage() {
  return <PrefixContent title={PAGE_TITLE} description={PAGE_DESCRIPTION} />;
}
