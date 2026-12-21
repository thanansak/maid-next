"use client";

import { useCallback, useEffect, useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { HugeiconsIcon } from "@hugeicons/react";
import type { IconSvgElement } from "@hugeicons/react";

// ============================================================
// Types
// ============================================================

export interface ContentTabItem {
  value: string;
  label: string;
  icon?: IconSvgElement;
  title?: string;
  description?: string;
  content: React.ReactNode;
  rightAccessory?: React.ReactNode;
}

interface ContentTabsProps {
  tabs: ContentTabItem[];
  defaultValue?: string;
  /** Callback fired when the active tab changes */
  onValueChange?: (value: string) => void;
  /** If true, sync the active tab with the URL hash (e.g. #history) */
  hashSync?: boolean;
}

// ============================================================
// Component
// ============================================================

/**
 * Wrapper component สำหรับ shadcn Tabs — config-driven
 *
 * - `hashSync` — เก็บ active tab ใน URL hash เพื่อให้ refresh ไม่เด้ง
 * - `onValueChange` — callback เมื่อเปลี่ยนแท็บ
 */
export function ContentTabs({
  tabs,
  defaultValue,
  onValueChange,
  hashSync = false,
}: ContentTabsProps) {
  const fallback = defaultValue ?? tabs[0]?.value ?? "";

  // Read initial tab from URL hash if hashSync is enabled
  const getInitialTab = useCallback(() => {
    if (!hashSync) return fallback;
    if (typeof window === "undefined") return fallback;
    const hash = window.location.hash.replace("#", "");
    const isValid = tabs.some((t) => t.value === hash);
    return isValid ? hash : fallback;
  }, [hashSync, fallback, tabs]);

  const [activeTab, setActiveTab] = useState(getInitialTab);

  // Listen for hash changes (browser back/forward)
  useEffect(() => {
    if (!hashSync) return;

    const handleHashChange = () => {
      const hash = window.location.hash.replace("#", "");
      const isValid = tabs.some((t) => t.value === hash);
      if (isValid) setActiveTab(hash);
    };

    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, [hashSync, tabs]);

  const handleChange = (value: string) => {
    setActiveTab(value);
    onValueChange?.(value);
    if (hashSync) {
      window.history.replaceState(null, "", `#${value}`);
    }
  };

  return (
    <Tabs value={activeTab} onValueChange={handleChange}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <TabsList>
          {tabs.map((tab) => (
            <TabsTrigger key={tab.value} value={tab.value}>
              {tab.icon && <HugeiconsIcon icon={tab.icon} size={16} />}
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>
        {tabs.find((t) => t.value === activeTab)?.rightAccessory && (
          <div className="flex items-center">
            {tabs.find((t) => t.value === activeTab)?.rightAccessory}
          </div>
        )}
      </div>

      {tabs.map((tab) => (
        <TabsContent key={tab.value} value={tab.value} forceMount className="data-[state=inactive]:hidden mt-0">
          <div className="space-y-4">
            {(tab.title || tab.description) && (
              <div>
                {tab.title && (
                  <h3 className="text-base font-medium">{tab.title}</h3>
                )}
                {tab.description && (
                  <p className="text-sm text-muted-foreground">
                    {tab.description}
                  </p>
                )}
              </div>
            )}
            {tab.content}
          </div>
        </TabsContent>
      ))}
    </Tabs>
  );
}
