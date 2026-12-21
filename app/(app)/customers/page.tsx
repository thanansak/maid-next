import { Metadata } from "next";
import { CustomerContent } from "@/components/customers/customer-content";

const PAGE_TITLE = "ลูกค้า";
const PAGE_DESCRIPTION = "จัดการข้อมูลลูกค้าและสถานที่";

export const metadata: Metadata = {
  title: PAGE_TITLE,
};

export default function CustomersPage() {
  return <CustomerContent title={PAGE_TITLE} description={PAGE_DESCRIPTION} />;
}
