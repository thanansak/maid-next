"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import { FieldDescription, FieldGroup } from "@/components/ui/field";

// ============================================================
// Types
// ============================================================

interface AuthFormLayoutProps {
  title: string;
  subtitle?: string;
  error?: string | null;
  success?: string | null;
  footerLink?: { href: string; label: string };
  className?: string;
  onSubmit: (e: React.FormEvent) => void;
  children: React.ReactNode;
}

// ============================================================
// Component
// ============================================================

export function AuthFormLayout({
  title,
  subtitle,
  error,
  success,
  footerLink,
  className,
  onSubmit,
  children,
}: AuthFormLayoutProps) {
  return (
    <form className={cn("flex flex-col gap-6", className)} onSubmit={onSubmit}>
      <FieldGroup>
        {/* Header */}
        <div className="flex flex-col items-center gap-1 text-center">
          <h1 className="text-2xl font-bold">{title}</h1>
          {subtitle && (
            <p className="text-muted-foreground text-sm text-balance">
              {subtitle}
            </p>
          )}
        </div>

        {/* Messages */}
        {error && (
          <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
            {error}
          </div>
        )}
        {success && (
          <div className="rounded-md bg-green-500/10 p-3 text-sm text-green-600">
            {success}
          </div>
        )}

        {/* Content */}
        {children}

        {/* Footer */}
        {footerLink && (
          <FieldDescription className="text-center">
            <Link
              href={footerLink.href}
              className="underline underline-offset-4"
            >
              {footerLink.label}
            </Link>
          </FieldDescription>
        )}
      </FieldGroup>
    </form>
  );
}
