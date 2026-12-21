"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { FormInput } from "@/components/form/form-input";
import { ContentCard } from "@/components/shared/content-card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { settingService } from "@/services/setting";
import { useSettings } from "@/contexts/settings-context";
import type { AllSettings, WebsiteSettingsForm } from "@/types/setting";
import type { FilePondFile } from "filepond";
import { toast } from "sonner";

// ============================================================
// Dynamic Imports
// ============================================================

const FormFileUpload = dynamic(
  () =>
    import("@/components/form/form-file-upload").then(
      (mod) => mod.FormFileUpload,
    ),
  {
    ssr: false,
    loading: () => <Skeleton className="h-[100px] w-full rounded-xl" />,
  },
);

// ============================================================
// Types & Config
// ============================================================

type FileType = "logo" | "favicon" | "og_image";

interface SettingsFormProps {
  settings: AllSettings;
}

const FILE_UPLOAD_CONFIG: {
  type: FileType;
  label: string;
  maxFileSize: string;
  initialUrlKey: "logo_url" | "favicon_url" | "og_image_url";
}[] = [
    {
      type: "logo",
      label: "Logo",
      maxFileSize: "2MB",
      initialUrlKey: "logo_url",
    },
    {
      type: "favicon",
      label: "Favicon",
      maxFileSize: "1MB",
      initialUrlKey: "favicon_url",
    },
    {
      type: "og_image",
      label: "OG Image",
      maxFileSize: "2MB",
      initialUrlKey: "og_image_url",
    },
  ];

const UPLOAD_HANDLERS: Record<FileType, (file: File) => Promise<unknown>> = {
  logo: (f) => settingService.uploadLogo(f),
  favicon: (f) => settingService.uploadFavicon(f),
  og_image: (f) => settingService.uploadOgImage(f),
};

const DELETE_HANDLERS: Record<FileType, () => Promise<unknown>> = {
  logo: settingService.deleteLogo,
  favicon: settingService.deleteFavicon,
  og_image: settingService.deleteOgImage,
};

// ============================================================
// OG Preview
// ============================================================

function OgPreview({
  imageUrl,
  title,
  description,
}: {
  imageUrl: string | null;
  title: string;
  description: string;
}) {
  return (
    <div>
      <p className="text-xs font-medium text-muted-foreground mb-2">
        ตัวอย่าง (Preview)
      </p>
      <div className="rounded-lg border bg-card overflow-hidden">
        {imageUrl && (
          <div className="relative w-full aspect-[1.91/1] bg-muted">
            <Image
              src={imageUrl}
              alt="OG Preview"
              fill
              className="object-cover"
              unoptimized
            />
          </div>
        )}
        <div className="p-3 space-y-1">
          <p className="text-sm font-semibold text-primary truncate">
            {title || "ชื่อเว็บไซต์"}
          </p>
          <p className="text-xs text-muted-foreground line-clamp-2">
            {description || "คำอธิบายเว็บไซต์"}
          </p>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// Component
// ============================================================

export function SettingsForm({ settings }: SettingsFormProps) {
  const { refresh } = useSettings();

  const [formData, setFormData] = useState<WebsiteSettingsForm>({
    site_title: settings.site_title ?? "",
    site_description: settings.site_description ?? "",
    og_title: settings.og_title ?? "",
    og_description: settings.og_description ?? "",
  });

  const [ogImageUrl, setOgImageUrl] = useState(settings.og_image_url);
  const [pendingFiles, setPendingFiles] = useState<
    Record<FileType, File | null>
  >({
    logo: null,
    favicon: null,
    og_image: null,
  });
  const [isSaving, setIsSaving] = useState(false);

  const handleChange = (field: keyof WebsiteSettingsForm, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleFileUpdate = (type: FileType, files: FilePondFile[]) => {
    const raw = files[0]?.file;
    const file = raw instanceof File ? raw : null;
    setPendingFiles((prev) => ({ ...prev, [type]: file }));

    if (type === "og_image") {
      setOgImageUrl(file ? URL.createObjectURL(file) : settings.og_image_url);
    }
  };

  const handleDeleteFile = async (type: FileType) => {
    try {
      await DELETE_HANDLERS[type]();
      if (type === "og_image") setOgImageUrl(null);
      await refresh();
      toast.success("ลบรูปภาพสำเร็จ");
    } catch {
      toast.error("เกิดข้อผิดพลาดในการลบรูปภาพ");
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await settingService.update({ ...formData });

      const filesToUpload = (
        Object.entries(pendingFiles) as [FileType, File | null][]
      ).filter((entry): entry is [FileType, File] => entry[1] !== null);

      if (filesToUpload.length > 0) {
        await Promise.all(
          filesToUpload.map(([type, file]) => {
            const promise = UPLOAD_HANDLERS[type](file);
            return type === "og_image"
              ? promise.then((res) =>
                setOgImageUrl((res as { data: { url: string } }).data.url),
              )
              : promise;
          }),
        );
      }

      setPendingFiles({ logo: null, favicon: null, og_image: null });
      await refresh();
      toast.success("บันทึกการตั้งค่าสำเร็จ");
    } catch {
      toast.error("เกิดข้อผิดพลาดในการบันทึก");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <ContentCard
        title="ข้อมูลทั่วไป"
        description="ชื่อและคำอธิบายที่แสดงบนเว็บไซต์ของคุณ"
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <FormInput
            name="site_title"
            label="ชื่อเว็บไซต์"
            value={formData.site_title ?? ""}
            onChange={(e) => handleChange("site_title", e.target.value)}
            placeholder="Maid"
          />
          <FormInput
            name="site_description"
            label="คำอธิบายเว็บไซต์"
            value={formData.site_description ?? ""}
            onChange={(e) => handleChange("site_description", e.target.value)}
            placeholder="Maid Management System"
          />
        </div>
      </ContentCard>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <ContentCard
            title="รูปภาพ"
            description="ลากไฟล์มาวางหรือคลิกเพื่อเลือกไฟล์"
          >
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
              {FILE_UPLOAD_CONFIG.map(
                ({ type, label, maxFileSize, initialUrlKey }) => (
                  <FormFileUpload
                    key={type}
                    name={type}
                    label={label}
                    acceptedFileTypes={["image/*"]}
                    maxFileSize={maxFileSize}
                    onUpdateFiles={(files) => handleFileUpdate(type, files)}
                    onDeleteInitialFile={() => handleDeleteFile(type)}
                    disabled={isSaving}
                    initialFileUrl={settings[initialUrlKey]}
                  />
                ),
              )}
            </div>
          </ContentCard>
        </div>
        <div className="lg:col-span-2">
          <ContentCard
            title="OG & SEO"
            description="ข้อมูลที่แสดงเมื่อแชร์ลิงก์บน Social Media"
          >
            <div className="space-y-4">
              <FormInput
                name="og_title"
                label="OG Title"
                value={formData.og_title ?? ""}
                onChange={(e) => handleChange("og_title", e.target.value)}
                placeholder="ชื่อที่แสดงเมื่อแชร์ลิงก์"
              />
              <FormInput
                name="og_description"
                label="OG Description"
                value={formData.og_description ?? ""}
                onChange={(e) => handleChange("og_description", e.target.value)}
                placeholder="คำอธิบายที่แสดงเมื่อแชร์ลิงก์"
              />
              <Separator />
              <OgPreview
                imageUrl={ogImageUrl}
                title={formData.og_title || formData.site_title || ""}
                description={
                  formData.og_description || formData.site_description || ""
                }
              />
            </div>
          </ContentCard>
        </div>
      </div>



      <div className="flex justify-end">
        <Button onClick={handleSave} disabled={isSaving} size="lg">
          {isSaving ? "กำลังบันทึก..." : "บันทึกข้อมูล"}
        </Button>
      </div>
    </div>
  );
}
