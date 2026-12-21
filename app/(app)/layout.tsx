"use client";

import { AppSidebar } from "@/components/sidebar/app-sidebar";
import { Separator } from "@/components/ui/separator";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { useAuth } from "@/hooks/useAuth";
import { PageLoading } from "@/components/shared/page-loading";
import { AppBreadcrumb } from "@/components/shared/app-breadcrumb";
import appConfig from "@/config/app";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();
  const { layout } = appConfig;

  if (isLoading || !user) {
    return <PageLoading fullScreen delay={0} />;
  }

  return (
    <SidebarProvider defaultOpen={!layout.sidebarCollapsed}>
      <AppSidebar user={user} />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
          <div className="flex items-center gap-2 px-4">
            {layout.sidebarToggleable && <SidebarTrigger className="-ml-1" />}
            <Separator
              orientation="vertical"
              className="mr-2 data-vertical:h-4 data-vertical:self-auto"
            />
            <AppBreadcrumb />
          </div>
        </header>
        <div className="flex flex-1 flex-col gap-4 p-4 pt-0 min-w-0">
          {children}
        </div>
        {layout.showFooter && layout.footerText && (
          <footer className="border-t px-4 py-3 text-center text-xs text-muted-foreground">
            {layout.footerText}
          </footer>
        )}
      </SidebarInset>
    </SidebarProvider>
  );
}
