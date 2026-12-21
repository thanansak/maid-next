import { Metadata } from "next";
import { CustomerContractContent } from "@/components/customers/customer-contract-content";

const PAGE_TITLE = "สัญญาจ้าง";
const PAGE_DESCRIPTION = "จัดการสัญญาจ้างของลูกค้า";

export const metadata: Metadata = {
  title: PAGE_TITLE,
};

export default function CustomerContractsPage() {
  return <CustomerContractContent title={PAGE_TITLE} description={PAGE_DESCRIPTION} />;
}
