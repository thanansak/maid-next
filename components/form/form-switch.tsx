"use client";

import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

// ============================================================
// Types
// ============================================================

interface FormSwitchProps {
  name: string;
  label: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
}

// ============================================================
// Component
// ============================================================

export function FormSwitch({
  name,
  label,
  checked,
  onCheckedChange,
  disabled,
}: FormSwitchProps) {
  return (
    <div className="flex items-center gap-3 pt-6">
      <Switch
        id={name}
        checked={checked}
        onCheckedChange={onCheckedChange}
        disabled={disabled}
      />
      <Label htmlFor={name}>{label}</Label>
    </div>
  );
}
