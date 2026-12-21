import { Metadata } from "next";
import { PermissionContent } from "@/components/permissions/permission-content";

const PAGE_TITLE = "จัดการสิทธิ์การใช้งาน";
const PAGE_DESCRIPTION = "จัดการสิทธิ์การใช้งานทั้งหมดในระบบ";

export const metadata: Metadata = {
  title: PAGE_TITLE,
};

export default function PermissionsPage() {
  return (
    <PermissionContent title={PAGE_TITLE} description={PAGE_DESCRIPTION} />
  );
}
