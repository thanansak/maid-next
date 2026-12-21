"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

// ============================================================
// Types
// ============================================================

interface FormInputProps extends Omit<
  React.ComponentProps<"input">,
  "className"
> {
  name: string;
  label: string;
  error?: string;
}

// ============================================================
// Component
// ============================================================

export function FormInput({ name, label, error, ...props }: FormInputProps) {
  return (
    <div className="space-y-2">
      <Label htmlFor={name}>
        {label}
        {props.required && <span className="text-destructive">*</span>}
      </Label>
      <Input id={name} name={name} aria-invalid={!!error} {...props} />
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
