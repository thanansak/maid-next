"use client";

import { useState } from "react";
import { Copy, Check } from "lucide-react";
import { cn } from "@/lib/utils";

// ============================================================
// Types
// ============================================================

interface DetailFieldProps {
  label: string;
  value?: string | number | null;
  /** Render custom content instead of plain text */
  children?: React.ReactNode;
  /** Show a copy-to-clipboard button next to the value */
  copyable?: boolean;
  className?: string;
}

// ============================================================
// Component
// ============================================================

/**
 * Reusable label + value display for detail/profile views.
 *
 * Usage:
 * ```
 * <DetailField label="ชื่อ" value="สมชาย" />
 * <DetailField label="เลขบัญชี" value="123-456-789" copyable />
 * <DetailField label="สถานะ"><Badge>Active</Badge></DetailField>
 * ```
 */
export function DetailField({
  label,
  value,
  children,
  copyable = false,
  className,
}: DetailFieldProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!value) return;
    await navigator.clipboard.writeText(String(value));
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className={cn("space-y-1", className)}>
      <p className="text-xs text-muted-foreground">{label}</p>
      {children ?? (
        <div className="flex items-center gap-1.5">
          <p className="text-sm font-medium">{value || "—"}</p>
          {copyable && value && (
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center justify-center rounded-md p-1 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
              title="คัดลอก"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5 text-green-500" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
