import { Metadata } from "next";
import { RoleContent } from "@/components/roles/role-content";

const PAGE_TITLE = "จัดการบทบาท";
const PAGE_DESCRIPTION = "จัดการบทบาทและกำหนดสิทธิ์ทั้งหมดในระบบ";

export const metadata: Metadata = {
  title: PAGE_TITLE,
};

export default function RolesPage() {
  return <RoleContent title={PAGE_TITLE} description={PAGE_DESCRIPTION} />;
}
