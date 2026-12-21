"use client";

import { Toaster } from "sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/auth-context";
import { SettingsProvider } from "@/contexts/settings-context";

/**
 * Client-side providers wrapper
 *
 * รวม providers ทั้งหมดไว้ที่เดียว เพื่อให้ root layout
 * ยังคงเป็น Server Component ได้
 */
export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <SettingsProvider>
        <TooltipProvider>
          {children}
          <Toaster position="top-right" richColors />
        </TooltipProvider>
      </SettingsProvider>
    </AuthProvider>
  );
}
