import { Metadata } from "next";
import { GenderContent } from "@/components/genders/gender-content";

const PAGE_TITLE = "จัดการเพศ";
const PAGE_DESCRIPTION = "จัดการเพศทั้งหมดในระบบ";

export const metadata: Metadata = {
  title: PAGE_TITLE,
};

export default function GendersPage() {
  return <GenderContent title={PAGE_TITLE} description={PAGE_DESCRIPTION} />;
}
