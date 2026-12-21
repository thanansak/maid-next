"use client";

import { CustomerForm } from "@/components/customers/customer-form";
import { PageHeader } from "@/components/shared/page-header";

export default function CreateCustomerPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="เพิ่มลูกค้า" description="กรอกข้อมูลลูกค้าใหม่" />
      <CustomerForm />
    </div>
  );
}
