"use client";

/* eslint-disable @next/next/no-img-element */
import { GalleryVerticalEnd } from "lucide-react";
import { useSettings } from "@/contexts/settings-context";
import appConfig from "@/config/app";

/**
 * Auth Logo — แสดง logo + ชื่อเว็บไซต์ในหน้า Login/Register
 * ดึงข้อมูลจาก Settings API, fallback ไปใช้ค่า default จาก config
 */
export function AuthLogo() {
  const { settings } = useSettings();

  const displayName = settings?.site_title || appConfig.name;
  const logoUrl = settings?.logo_url;

  return (
    <a href="#" className="flex items-center gap-2 font-medium text-lg">
      {logoUrl ? (
        <div className="flex size-8 items-center justify-center rounded-md overflow-hidden">
          <img
            src={logoUrl}
            alt={displayName}
            width={32}
            height={32}
            className="size-8 object-contain"
          />
        </div>
      ) : (
        <div className="bg-primary text-primary-foreground flex size-8 items-center justify-center rounded-md">
          <GalleryVerticalEnd className="size-5" />
        </div>
      )}
      {displayName}
    </a>
  );
}
