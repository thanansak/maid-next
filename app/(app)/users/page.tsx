import { Metadata } from "next";
import { UserContent } from "@/components/users/user-content";

const PAGE_TITLE = "จัดการผู้ใช้งาน";
const PAGE_DESCRIPTION = "จัดการผู้ใช้งานทั้งหมดในระบบ";

export const metadata: Metadata = {
  title: PAGE_TITLE,
};

export default function UsersPage() {
  return <UserContent title={PAGE_TITLE} description={PAGE_DESCRIPTION} />;
}
