"use client";

import { useEffect, useState } from "react";
import { settingService } from "@/services/setting";
import { SettingsForm } from "@/components/settings/settings-form";
import { CompanyForm } from "@/components/settings/company-form";
import { SocialSecurityForm } from "@/components/settings/social-security-form";
import { ContentTabs, type ContentTabItem } from "@/components/shared/content-tabs";
import { PageLoading } from "@/components/shared/page-loading";
import { PageHeader } from "@/components/shared/page-header";
import type { AllSettings } from "@/types/setting";

// ============================================================
// Settings Page
// ============================================================

export default function SettingsPage() {
  const [settings, setSettings] = useState<AllSettings | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    settingService
      .getAll()
      .then(({ data }) => setSettings(data))
      .catch(() => { })
      .finally(() => setIsLoading(false));
  }, []);

  if (isLoading || !settings) {
    return <PageLoading fullScreen />;
  }

  const tabs: ContentTabItem[] = [
    {
      value: "website",
      label: "ตั้งค่าเว็บไซต์",
      content: <SettingsForm settings={settings} />,
    },
    {
      value: "company",
      label: "ข้อมูลบริษัท",
      content: <CompanyForm settings={settings} />,
    },
    {
      value: "social-security",
      label: "ประกันสังคม",
      content: <SocialSecurityForm />,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="ตั้งค่า" description="จัดการข้อมูลเว็บไซต์และการตั้งค่าระบบ" />
      <ContentTabs tabs={tabs} hashSync />
    </div>
  );
}
