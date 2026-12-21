"use client";

import * as React from "react";
import Link from "next/link";
/* eslint-disable @next/next/no-img-element */

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { HugeiconsIcon } from "@hugeicons/react";
import { UnfoldMoreIcon } from "@hugeicons/core-free-icons";
import { iconRegistry } from "@/config/app";
import type { AppSwitcherConfig } from "@/types/config";
import { useSettings } from "@/contexts/settings-context";

export function TeamSwitcher({ config }: { config: AppSwitcherConfig }) {
  const { isMobile } = useSidebar();
  const { settings } = useSettings();
  const IconComponent = config.current.icon
    ? iconRegistry[config.current.icon]
    : null;

  // Use settings from API, fallback to config
  const displayName = settings?.site_title || config.current.name;
  const displayDesc = settings?.site_description || config.current.description;
  const logoUrl = settings?.logo_url;

  // ── Mode: Single ──
  // แสดงชื่อ app อย่างเดียว ไม่มี dropdown
  if (config.mode === "single") {
    return (
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton size="lg" asChild>
            <Link href={config.current.url}>
              {logoUrl ? (
                <div className="flex aspect-square size-8 items-center justify-center rounded-lg overflow-hidden">
                  <img src={logoUrl} alt={displayName} width={32} height={32} className="size-8 object-contain" />
                </div>
              ) : (
                <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 text-white shadow-sm">
                  {IconComponent && (
                    <HugeiconsIcon icon={IconComponent} strokeWidth={2} />
                  )}
                </div>
              )}
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-medium">{displayName}</span>
                {displayDesc && (
                  <span className="truncate text-xs">{displayDesc}</span>
                )}
              </div>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    );
  }

  // ── Mode: Multiple (SSO-style) ──
  // Dropdown เลือก app อื่น
  const apps = config.apps ?? [];

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size="lg"
              className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
            >
              {logoUrl ? (
                <div className="flex aspect-square size-8 items-center justify-center rounded-lg overflow-hidden">
                  <img src={logoUrl} alt={displayName} width={32} height={32} className="size-8 object-contain" />
                </div>
              ) : (
                <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 text-white shadow-sm">
                  {IconComponent && (
                    <HugeiconsIcon icon={IconComponent} strokeWidth={2} />
                  )}
                </div>
              )}
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-medium">
                  {config.current.name}
                </span>
                {config.current.description && (
                  <span className="truncate text-xs">
                    {config.current.description}
                  </span>
                )}
              </div>
              <HugeiconsIcon
                icon={UnfoldMoreIcon}
                strokeWidth={2}
                className="ml-auto"
              />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-xl"
            align="start"
            side={isMobile ? "bottom" : "right"}
            sideOffset={4}
          >
            <DropdownMenuLabel className="text-muted-foreground text-xs">
              Apps
            </DropdownMenuLabel>
            {apps.map((app) => {
              const AppIcon = app.icon ? iconRegistry[app.icon] : null;
              return (
                <DropdownMenuItem key={app.id} asChild className="gap-2 p-2">
                  <a
                    href={app.url}
                    target={app.url.startsWith("http") ? "_blank" : undefined}
                    rel={
                      app.url.startsWith("http")
                        ? "noopener noreferrer"
                        : undefined
                    }
                  >
                    <div className="flex size-6 items-center justify-center rounded-md border">
                      {AppIcon && (
                        <HugeiconsIcon
                          icon={AppIcon}
                          strokeWidth={2}
                          className="size-4"
                        />
                      )}
                    </div>
                    <div>
                      <div>{app.name}</div>
                      {app.description && (
                        <div className="text-muted-foreground text-xs">
                          {app.description}
                        </div>
                      )}
                    </div>
                  </a>
                </DropdownMenuItem>
              );
            })}
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
