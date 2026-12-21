"use client";

import * as React from "react";

import appConfig, { iconRegistry } from "@/config/app";
import { NavMain } from "@/components/sidebar/nav-main";
import { NavUser } from "@/components/sidebar/nav-user";
import { TeamSwitcher } from "@/components/sidebar/team-switcher";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar";
import type { User } from "@/types/auth";

interface AppSidebarProps extends React.ComponentProps<typeof Sidebar> {
  user: User;
}

export function AppSidebar({ user, ...props }: AppSidebarProps) {
  return (
    <Sidebar collapsible="icon" {...props}>
      {appConfig.appSwitcher.enabled && (
        <SidebarHeader>
          <TeamSwitcher config={appConfig.appSwitcher} />
        </SidebarHeader>
      )}
      <SidebarContent>
        <NavMain
          sections={appConfig.menu}
          iconRegistry={iconRegistry}
          userPermissions={user.permissions ?? []}
        />
      </SidebarContent>
      <SidebarFooter>
        <NavUser
          user={{
            name: user.name,
            email: user.email,
            avatar: user.avatar_url ?? "",
          }}
        />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
