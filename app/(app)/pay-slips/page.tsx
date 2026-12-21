import { Metadata } from "next";
import { PaySlipContent } from "@/components/pay-slips/pay-slip-content";

const PAGE_TITLE = "สลิปเงินเดือน";
const PAGE_DESCRIPTION = "จัดการสลิปเงินเดือน ค่าจ่าย และค่าหักของพนักงาน";

export const metadata: Metadata = {
  title: PAGE_TITLE,
};

export default function PaySlipsPage() {
  return <PaySlipContent title={PAGE_TITLE} description={PAGE_DESCRIPTION} />;
}
