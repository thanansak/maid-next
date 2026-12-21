"use client";

import dynamic from "next/dynamic";
import { ContentCard } from "@/components/shared/content-card";
import { ContentTabs } from "@/components/shared/content-tabs";
import type { ContentTabItem } from "@/components/shared/content-tabs";
import { ProfileInfoForm } from "@/components/profile/profile-info-form";
import { ChangePasswordForm } from "@/components/profile/change-password-form";
import { useAuth } from "@/hooks/useAuth";
import { PageHeader } from "@/components/shared/page-header";
import { UserIcon, SecurityLockIcon } from "@hugeicons/core-free-icons";
import type { PageContentProps } from "@/types/shared";
import { Skeleton } from "@/components/ui/skeleton";

const ProfileAvatarUpload = dynamic(
  () =>
    import("@/components/profile/profile-avatar-upload").then(
      (mod) => mod.ProfileAvatarUpload
    ),
  {
    ssr: false,
    loading: () => <Skeleton className="h-[170px] w-[170px] rounded-full" />,
  }
);

// ============================================================
// Tab Config
// ============================================================

const tabs: ContentTabItem[] = [
  {
    value: "profile",
    label: "ข้อมูลส่วนตัว",
    icon: UserIcon,
    title: "ข้อมูลส่วนตัว",
    description: "แก้ไขชื่อ, username และ email ของคุณ",
    content: <ProfileInfoForm />,
  },
  {
    value: "password",
    label: "เปลี่ยนรหัสผ่าน",
    icon: SecurityLockIcon,
    title: "เปลี่ยนรหัสผ่าน",
    description: "ใช้รหัสผ่านที่มีความยาวอย่างน้อย 8 ตัวอักษร",
    content: <ChangePasswordForm />,
  },
];

// ============================================================
// Component
// ============================================================

export function ProfileContent({ title, description }: PageContentProps) {
  const { user } = useAuth();

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <PageHeader title={title} description={description} />

      {/* Content */}
      <div className="grid gap-6 md:grid-cols-12">
        {/* Left — Avatar Card */}
        <ContentCard className="h-fit md:col-span-4">
          <div className="flex flex-col items-center gap-4">
            <ProfileAvatarUpload />
            <div className="text-center">
              <p className="font-medium">{user?.name}</p>
              <p className="text-sm text-muted-foreground">{user?.email}</p>
              <p className="text-xs text-muted-foreground mt-1">{user?.role}</p>
            </div>
          </div>
        </ContentCard>

        {/* Right — Tabs */}
        <ContentCard className="md:col-span-8">
          <ContentTabs tabs={tabs} hashSync />
        </ContentCard>
      </div>
    </div>
  );
}
