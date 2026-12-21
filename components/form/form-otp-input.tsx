"use client";

import { useRef } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

// ============================================================
// Types
// ============================================================

interface FormOtpInputProps {
  label?: string;
  length?: number;
  value: string[];
  onChange: (value: string[]) => void;
}

// ============================================================
// Component
// ============================================================

export function FormOtpInput({
  label = "รหัส OTP",
  length = 6,
  value,
  onChange,
}: FormOtpInputProps) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);

  const handleChange = (index: number, inputValue: string) => {
    if (inputValue.length > 1) inputValue = inputValue.slice(-1);
    if (inputValue && !/^[A-Za-z0-9]$/.test(inputValue)) return;

    const newValue = [...value];
    newValue[index] = inputValue.toUpperCase();
    onChange(newValue);

    if (inputValue && index < length - 1) {
      refs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !value[index] && index > 0) {
      refs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData
      .getData("text")
      .replace(/[^A-Za-z0-9]/g, "")
      .toUpperCase()
      .slice(0, length);
    if (pasted.length === length) {
      onChange(pasted.split(""));
      refs.current[length - 1]?.focus();
    }
  };

  return (
    <div className="space-y-2">
      {label && <Label>{label}</Label>}
      <div className="flex justify-center gap-2" onPaste={handlePaste}>
        {value.map((digit, i) => (
          <Input
            key={i}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="text"
            maxLength={1}
            className="h-12 w-12 text-center text-lg font-semibold uppercase"
            value={digit}
            onChange={(e) => handleChange(i, e.target.value)}
            onKeyDown={(e) => handleKeyDown(i, e)}
          />
        ))}
      </div>
    </div>
  );
}
