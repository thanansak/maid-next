"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

// ============================================================
// Types
// ============================================================

interface ContentCardProps {
  title?: string;
  description?: string;
  className?: string;
  headerAction?: React.ReactNode;
  children: React.ReactNode;
}

// ============================================================
// Component
// ============================================================

/**
 * Wrapper component สำหรับ shadcn Card — ลดการ import ซ้ำ
 *
 * @example
 * ```tsx
 * <ContentCard title="ข้อมูลส่วนตัว" description="แก้ไขข้อมูลของคุณ">
 *   <ProfileInfoForm />
 * </ContentCard>
 * ```
 */
export function ContentCard({
  title,
  description,
  className,
  headerAction,
  children,
}: ContentCardProps) {
  return (
    <Card className={className}>
      {(title || description) && (
        <CardHeader className={headerAction ? "flex flex-row items-center justify-between space-y-0" : undefined}>
          <div>
            {title && <CardTitle>{title}</CardTitle>}
            {description && <CardDescription>{description}</CardDescription>}
          </div>
          {headerAction}
        </CardHeader>
      )}
      <CardContent>{children}</CardContent>
    </Card>
  );
}
