import { Metadata } from "next";
import { BankContent } from "@/components/banks/bank-content";

const PAGE_TITLE = "จัดการธนาคาร";
const PAGE_DESCRIPTION = "จัดการธนาคารทั้งหมดในระบบ";

export const metadata: Metadata = {
  title: PAGE_TITLE,
};

export default function BanksPage() {
  return <BankContent title={PAGE_TITLE} description={PAGE_DESCRIPTION} />;
}
