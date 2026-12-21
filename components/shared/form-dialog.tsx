"use client";

import { useRef } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { DialogContainerProvider } from "@/components/ui/combobox";
import { Button } from "@/components/ui/button";
import { SubmitButton } from "@/components/form/submit-button";

// ============================================================
// Types
// ============================================================

const sizeClasses = {
  sm: "sm:max-w-md",
  md: "sm:max-w-lg",
  lg: "sm:max-w-2xl",
  xl: "sm:max-w-4xl",
  full: "sm:max-w-[90vw]",
} as const;

type DialogSize = keyof typeof sizeClasses;

interface FormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  size?: DialogSize;
  children: React.ReactNode;
}

// ============================================================
// Main Component
// ============================================================

export function FormDialog({
  open,
  onOpenChange,
  title,
  description,
  size = "sm",
  children,
}: FormDialogProps) {
  const portalContainerRef = useRef<HTMLDivElement | null>(null);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={`${sizeClasses[size]} overflow-hidden flex flex-col max-h-[90vh]`}>
        <DialogHeader className="shrink-0">
          <DialogTitle>{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>
        <DialogContainerProvider containerRef={portalContainerRef}>
          <div className="overflow-y-auto flex-1 -mx-6 px-6">
            <div className="py-0.5">
              {children}
            </div>
          </div>
        </DialogContainerProvider>
        {/* Combobox dropdowns portal here — absolutely positioned, no layout impact */}
        <div
          ref={portalContainerRef}
          className="absolute inset-0 pointer-events-none *:pointer-events-auto"
        />
      </DialogContent>
    </Dialog>
  );
}

// ============================================================
// Footer Sub-Component
// ============================================================

interface FormDialogFooterProps {
  isSubmitting: boolean;
  disabled?: boolean;
  onCancel: () => void;
  submitLabel?: string;
  cancelLabel?: string;
}

/**
 * Standard footer with Cancel + Submit buttons.
 * Use inside FormContainer's render prop.
 *
 * @example
 * ```tsx
 * <FormContainer onSubmit={...}>
 *   {({ isSubmitting }) => (
 *     <>
 *       <FormInput ... />
 *       <FormDialogFooter isSubmitting={isSubmitting} onCancel={() => onOpenChange(false)} />
 *     </>
 *   )}
 * </FormContainer>
 * ```
 */
export function FormDialogFooter({
  isSubmitting,
  disabled,
  onCancel,
  submitLabel = "บันทึก",
  cancelLabel = "ยกเลิก",
}: FormDialogFooterProps) {
  return (
    <div className="sticky bottom-0 bg-background border-t pt-3 pb-1 flex justify-end gap-2 -mx-1 px-1">
      <Button type="button" variant="outline" onClick={onCancel}>
        {cancelLabel}
      </Button>
      <SubmitButton
        isSubmitting={isSubmitting}
        disabled={disabled}
        label={submitLabel}
      />
    </div>
  );
}
