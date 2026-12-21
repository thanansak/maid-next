"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import React from "react";

// ============================================================
// Route-to-label map
// ============================================================

const ROUTE_LABELS: Record<string, string> = {
  dashboard: "แดชบอร์ด",
  employees: "พนักงาน",
  create: "เพิ่มข้อมูล",
  edit: "แก้ไขข้อมูล",
  users: "ผู้ใช้งาน",
  roles: "บทบาท",
  permissions: "สิทธิ์",
  banks: "ธนาคาร",
  prefixes: "คำนำหน้า",
  genders: "เพศ",
  positions: "ตำแหน่ง",
  "education-levels": "ระดับการศึกษา",
  profile: "โปรไฟล์",
  settings: "ตั้งค่าเว็บไซต์",
  "work-assignments": "สถานที่ปฏิบัติงาน",
  "group-employees": "กลุ่มพนักงาน",
  "time-attendances": "เข้างาน",
};

// UUID pattern — skip rendering as breadcrumb text
const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// ============================================================
// Component
// ============================================================

export function AppBreadcrumb() {
  const pathname = usePathname();
  const segments = pathname.split("/").filter(Boolean);

  // Don't show breadcrumb on root/dashboard (single segment)
  if (segments.length <= 1) return null;

  return (
    <Breadcrumb>
      <BreadcrumbList>
        {segments.map((segment, index) => {
          const isLast = index === segments.length - 1;
          const href = "/" + segments.slice(0, index + 1).join("/");
          const isUuid = UUID_REGEX.test(segment);

          // Skip UUID segments (e.g. /employees/[id]/edit → skip [id])
          if (isUuid) return null;

          const label = ROUTE_LABELS[segment] ?? segment;

          return (
            <React.Fragment key={href}>
              {index > 0 && <BreadcrumbSeparator />}
              <BreadcrumbItem>
                {isLast ? (
                  <BreadcrumbPage>{label}</BreadcrumbPage>
                ) : (
                  <BreadcrumbLink asChild>
                    <Link href={href}>{label}</Link>
                  </BreadcrumbLink>
                )}
              </BreadcrumbItem>
            </React.Fragment>
          );
        })}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
