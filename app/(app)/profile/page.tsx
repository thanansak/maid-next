import { Metadata } from "next";
import { ProfileContent } from "@/components/profile/profile-content";

const PAGE_TITLE = "โปรไฟล์";
const PAGE_DESCRIPTION = "จัดการข้อมูลส่วนตัวและรหัสผ่าน";

export const metadata: Metadata = {
  title: PAGE_TITLE,
};

export default function ProfilePage() {
  return <ProfileContent title={PAGE_TITLE} description={PAGE_DESCRIPTION} />;
}
