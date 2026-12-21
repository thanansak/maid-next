"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";

// ============================================================
// Types
// ============================================================

interface FormSelectOption {
  value: string;
  label: string;
}

interface FormSelectProps {
  name: string;
  label: string;
  options: FormSelectOption[];
  defaultValue?: string;
  placeholder?: string;
  required?: boolean;
  error?: string;
}

// ============================================================
// Component
// ============================================================

/**
 * Select field สำหรับใช้ภายใน FormContainer
 *
 * - required=true  → เลือกตัวแรกทิ้งไว้อัตโนมัติ (ถ้าไม่ได้ส่ง defaultValue)
 * - required=false → แสดง placeholder "เลือก..." ปกติ
 */
export function FormSelect({
  name,
  label,
  options,
  defaultValue,
  placeholder = "เลือก...",
  required,
  error,
}: FormSelectProps) {
  // ถ้า required + ยังไม่มี defaultValue → ให้เลือกตัวแรกทิ้งไว้เลย
  const resolvedDefault =
    defaultValue || (required && options.length > 0 ? options[0].value : "");

  return (
    <div className="space-y-2">
      <Label htmlFor={name}>
        {label}
        {required && <span className="text-destructive ml-1">*</span>}
      </Label>
      <Select
        name={name}
        defaultValue={resolvedDefault}
        required={required}
      >
        <SelectTrigger id={name} className="w-full">
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {options.map((opt) => (
            <SelectItem key={opt.value} value={opt.value}>
              {opt.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {error && (
        <p className="text-sm text-destructive">{error}</p>
      )}
    </div>
  );
}
