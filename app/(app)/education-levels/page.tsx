import { Metadata } from "next";
import { EducationLevelContent } from "@/components/education-levels/education-level-content";

const PAGE_TITLE = "จัดการระดับการศึกษา";
const PAGE_DESCRIPTION = "จัดการระดับการศึกษาทั้งหมดในระบบ";

export const metadata: Metadata = {
  title: PAGE_TITLE,
};

export default function EducationLevelsPage() {
  return <EducationLevelContent title={PAGE_TITLE} description={PAGE_DESCRIPTION} />;
}
