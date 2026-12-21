"use client";

import { Button } from "@/components/ui/button";

// ============================================================
// Types
// ============================================================

interface SubmitButtonProps {
  isSubmitting?: boolean;
  disabled?: boolean;
  label?: string;
  submittingLabel?: string;
}

// ============================================================
// Component
// ============================================================

export function SubmitButton({
  isSubmitting = false,
  disabled = false,
  label = "บันทึก",
  submittingLabel = "กำลังบันทึก...",
}: SubmitButtonProps) {
  return (
    <Button type="submit" disabled={isSubmitting || disabled}>
      {isSubmitting ? submittingLabel : label}
    </Button>
  );
}
