import { Metadata } from "next";
import { DashboardContent } from "@/components/dashboard/dashboard-content";

export const metadata: Metadata = {
  title: "แดชบอร์ด",
};

export default function DashboardPage() {
  return <DashboardContent />;
}
