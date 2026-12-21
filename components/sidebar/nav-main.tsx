"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Separator } from "@/components/ui/separator";
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import type { MenuSection, MenuEntry, IconRegistry } from "@/types/config";
import {
  isMenuHeader,
  isMenuDivider,
  isMenuItemWithSub,
  isMenuItemDirect,
} from "@/types/config";

// ============================================================
// Permission Check
// ============================================================

function hasAccess(required?: string[], userPerms?: string[]): boolean {
  if (!required || required.length === 0) return true;
  if (!userPerms || userPerms.length === 0) return false;
  return required.some((p) => userPerms.includes(p));
}

// ============================================================
// Active State Matching
// ============================================================

function isActive(pathname: string, patterns?: string[]): boolean {
  if (!patterns || patterns.length === 0) return false;
  return patterns.some((pattern) => {
    if (pattern.endsWith("/*")) {
      const base = pattern.slice(0, -2);
      return pathname === base || pathname.startsWith(base + "/");
    }
    return pathname === pattern;
  });
}

// ============================================================
// NavMain Component
// ============================================================

export function NavMain({
  sections,
  iconRegistry,
  userPermissions,
}: {
  sections: MenuSection[];
  iconRegistry: IconRegistry;
  userPermissions: string[];
}) {
  const pathname = usePathname();

  const renderEntry = (entry: MenuEntry, index: number) => {
    // ── Header ──
    if (isMenuHeader(entry)) {
      return (
        <SidebarGroupLabel key={`header-${index}`} className="mt-2">
          {entry.header}
        </SidebarGroupLabel>
      );
    }

    // ── Divider ──
    if (isMenuDivider(entry)) {
      return <Separator key={`divider-${index}`} className="my-2" />;
    }

    // ── Menu with Submenu ──
    if (isMenuItemWithSub(entry)) {
      if (!hasAccess(entry.permissions, userPermissions)) return null;

      const filteredItems = entry.items.filter((sub) =>
        hasAccess(sub.permissions, userPermissions),
      );
      if (filteredItems.length === 0) return null;

      const active = isActive(pathname, entry.active);
      const IconComponent = entry.icon ? iconRegistry[entry.icon] : null;

      return (
        <Collapsible
          key={entry.text}
          asChild
          defaultOpen={active}
          className="group/collapsible"
        >
          <SidebarMenuItem>
            <CollapsibleTrigger asChild>
              <SidebarMenuButton tooltip={entry.text} isActive={active}>
                {IconComponent && (
                  <HugeiconsIcon icon={IconComponent} strokeWidth={2} />
                )}
                <span>{entry.text}</span>
                <HugeiconsIcon
                  icon={ArrowRight01Icon}
                  strokeWidth={2}
                  className="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90"
                />
              </SidebarMenuButton>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <SidebarMenuSub>
                {filteredItems.map((subItem) => (
                  <SidebarMenuSubItem key={subItem.url}>
                    <SidebarMenuSubButton
                      asChild
                      isActive={pathname === subItem.url}
                    >
                      <Link href={subItem.url}>
                        <span>{subItem.text}</span>
                      </Link>
                    </SidebarMenuSubButton>
                  </SidebarMenuSubItem>
                ))}
              </SidebarMenuSub>
            </CollapsibleContent>
          </SidebarMenuItem>
        </Collapsible>
      );
    }

    // ── Direct Menu Item (no submenu) ──
    if (isMenuItemDirect(entry)) {
      if (!hasAccess(entry.permissions, userPermissions)) return null;

      const active = isActive(pathname, entry.active);
      const IconComponent = entry.icon ? iconRegistry[entry.icon] : null;

      return (
        <SidebarMenuItem key={entry.url}>
          <SidebarMenuButton asChild tooltip={entry.text} isActive={active}>
            <Link href={entry.url}>
              {IconComponent && (
                <HugeiconsIcon icon={IconComponent} strokeWidth={2} />
              )}
              <span>{entry.text}</span>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
      );
    }

    return null;
  };

  /** Check if a section has at least one accessible menu item */
  const sectionHasAccessibleItems = (section: MenuSection): boolean => {
    return section.items.some((entry) => {
      if (isMenuHeader(entry) || isMenuDivider(entry)) return false;
      if (isMenuItemDirect(entry)) return hasAccess(entry.permissions, userPermissions);
      if (isMenuItemWithSub(entry)) {
        if (!hasAccess(entry.permissions, userPermissions)) return false;
        return entry.items.some((sub) => hasAccess(sub.permissions, userPermissions));
      }
      return false;
    });
  };

  return (
    <>
      {sections.map((section) => {
        if (!sectionHasAccessibleItems(section)) return null;

        return (
          <SidebarGroup key={section.label}>
            <SidebarGroupLabel>{section.label}</SidebarGroupLabel>
            <SidebarMenu>{section.items.map(renderEntry)}</SidebarMenu>
          </SidebarGroup>
        );
      })}
    </>
  );
}
