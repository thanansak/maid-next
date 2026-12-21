"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import { settingService } from "@/services/setting";
import type { AllSettings } from "@/types/setting";

// ============================================================
// Context
// ============================================================

interface SettingsContextType {
  settings: AllSettings | null;
  isLoading: boolean;
  refresh: () => Promise<void>;
}

const SettingsContext = createContext<SettingsContextType>({
  settings: null,
  isLoading: true,
  refresh: async () => { },
});

// ============================================================
// Provider
// ============================================================

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<AllSettings | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchSettings = useCallback(async () => {
    try {
      const { data } = await settingService.getAll();
      setSettings(data);
    } catch {
      // Silently fail — use defaults from static metadata
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  // ── Update document.title dynamically ──
  // ใช้ pathname เพื่อดักเมื่อ Next.js เปลี่ยนหน้า แทนการใช้ MutationObserver
  // ซึ่งอาจจะทำให้เกิด Infinite Loop ทะเลาะกับ Next.js Router ได้
  const pathname = usePathname();

  useEffect(() => {
    const siteTitle = settings?.site_title;
    if (!siteTitle) return;

    const DEFAULT_NAME = "Maid";

    // Next.js อาจจะเซ็ต title หลังจาก route change นิดหน่อย
    // จึงใช้ setTimeout เพื่อรอให้ Next.js เซ็ต title ให้เสร็จก่อนแล้วค่อย replace
    const timer = setTimeout(() => {
      const current = document.title;
      if (current.includes(DEFAULT_NAME)) {
        document.title = current.replace(DEFAULT_NAME, siteTitle);
      } else if (!current.includes(siteTitle) && current.trim() !== "") {
        // Only override if we don't already have the site title and it's not empty
        // Some Next.js pages might clear it briefly
        document.title = siteTitle;
      }
    }, 100);

    return () => clearTimeout(timer);
  }, [settings?.site_title, pathname]);

  // ── Update meta description ──
  useEffect(() => {
    if (settings?.site_description) {
      const meta = document.querySelector('meta[name="description"]');
      if (meta) {
        meta.setAttribute("content", settings.site_description);
      } else {
        const newMeta = document.createElement("meta");
        newMeta.name = "description";
        newMeta.content = settings.site_description;
        document.head.appendChild(newMeta);
      }
    }
  }, [settings?.site_description]);

  // ── Update OG tags ──
  useEffect(() => {
    const updateOgTag = (property: string, content: string | null) => {
      if (!content) return;
      let meta = document.querySelector(
        `meta[property="${property}"]`,
      ) as HTMLMetaElement | null;
      if (meta) {
        meta.content = content;
      } else {
        meta = document.createElement("meta");
        meta.setAttribute("property", property);
        meta.content = content;
        document.head.appendChild(meta);
      }
    };

    updateOgTag("og:title", settings?.og_title ?? settings?.site_title ?? null);
    updateOgTag(
      "og:description",
      settings?.og_description ?? settings?.site_description ?? null,
    );
    if (settings?.og_image_url) {
      updateOgTag("og:image", settings.og_image_url);
    }
  }, [settings]);

  // ── Update Favicon dynamically ──
  useEffect(() => {
    const faviconHref =
      settings?.favicon_url ??
      `data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'><rect width='32' height='32' rx='6' fill='%233b82f6'/><text x='16' y='23' font-size='20' font-weight='bold' text-anchor='middle' fill='white'>M</text></svg>`;

    let link = document.querySelector(
      'link[rel="icon"]',
    ) as HTMLLinkElement | null;
    if (link) {
      link.href = faviconHref;
    } else {
      link = document.createElement("link");
      link.rel = "icon";
      link.href = faviconHref;
      document.head.appendChild(link);
    }
  }, [settings?.favicon_url]);

  return (
    <SettingsContext.Provider
      value={{ settings, isLoading, refresh: fetchSettings }}
    >
      {children}
    </SettingsContext.Provider>
  );
}

// ============================================================
// Hook
// ============================================================

export function useSettings() {
  return useContext(SettingsContext);
}
