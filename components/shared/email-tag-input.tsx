"use client";

import { useState, useRef, useCallback } from "react";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { X } from "lucide-react";

// ============================================================
// Types
// ============================================================

interface EmailTagInputProps {
  /** Current array of emails */
  value: string[];
  /** Called when emails change */
  onChange: (emails: string[]) => void;
  /** Placeholder text */
  placeholder?: string;
  /** Label displayed above the input */
  label?: string;
  /** Whether the field is disabled */
  disabled?: boolean;
}

// ============================================================
// Helpers
// ============================================================

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isValidEmail(email: string): boolean {
  return EMAIL_REGEX.test(email.trim());
}

// ============================================================
// Component — Email Tag Input
// พิมพ์ email → กด Enter / , / Tab → เพิ่มเป็น tag
// กด ✕ หรือ Backspace (ตอน input ว่าง) → ลบ tag สุดท้าย
// ============================================================

export function EmailTagInput({
  value,
  onChange,
  placeholder = "พิมพ์อีเมลแล้วกด Enter",
  label,
  disabled = false,
}: EmailTagInputProps) {
  const [inputValue, setInputValue] = useState("");
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const addEmail = useCallback(
    (raw: string) => {
      const email = raw.trim().toLowerCase();
      if (!email) return;

      if (!isValidEmail(email)) {
        setError(`"${email}" ไม่ใช่อีเมลที่ถูกต้อง`);
        return;
      }

      if (value.includes(email)) {
        setError(`"${email}" ถูกเพิ่มแล้ว`);
        return;
      }

      setError("");
      onChange([...value, email]);
      setInputValue("");
    },
    [value, onChange]
  );

  const removeEmail = useCallback(
    (index: number) => {
      onChange(value.filter((_, i) => i !== index));
    },
    [value, onChange]
  );

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const val = inputValue.trim();

    // Enter or comma → add tag
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      if (val) addEmail(val);
      return;
    }

    // Tab → add tag if has value, else let browser handle
    if (e.key === "Tab" && val) {
      e.preventDefault();
      addEmail(val);
      return;
    }

    // Backspace on empty → remove last tag
    if (e.key === "Backspace" && !inputValue && value.length > 0) {
      removeEmail(value.length - 1);
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData("text");
    // Support pasting multiple emails separated by comma, semicolon, space, or newline
    const emails = pasted.split(/[,;\s\n]+/).filter(Boolean);
    if (emails.length > 1) {
      e.preventDefault();
      let hasError = false;
      const newEmails = [...value];
      for (const raw of emails) {
        const email = raw.trim().toLowerCase();
        if (isValidEmail(email) && !newEmails.includes(email)) {
          newEmails.push(email);
        } else if (!isValidEmail(email)) {
          hasError = true;
        }
      }
      onChange(newEmails);
      setInputValue("");
      if (hasError) setError("บาง email ที่วางไม่ถูกต้องและถูกข้ามไป");
    }
  };

  return (
    <div className="space-y-2">
      {label && <Label>{label}</Label>}
      <div
        className={cn(
          // Match the project's Input styling: rounded-4xl, bg-input/30, border-input
          "flex min-h-9 w-full flex-wrap items-center gap-1.5",
          "rounded-4xl border border-input bg-input/30 px-3 py-1",
          "text-base md:text-sm transition-colors",
          // Focus ring matching Input component
          "focus-within:border-ring focus-within:ring-ring/50 focus-within:ring-[3px]",
          disabled && "pointer-events-none cursor-not-allowed opacity-50"
        )}
        onClick={() => inputRef.current?.focus()}
      >
        {/* ── Tags ── */}
        {value.map((email, index) => (
          <Badge
            key={email}
            variant="secondary"
            className="gap-1 pl-2 pr-1 py-0.5 text-xs font-normal h-auto"
          >
            {email}
            {!disabled && (
              <button
                type="button"
                className="ml-0.5 rounded-full p-0.5 hover:bg-muted-foreground/20 transition-colors"
                onClick={(e) => {
                  e.stopPropagation();
                  removeEmail(index);
                }}
                aria-label={`ลบ ${email}`}
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </Badge>
        ))}

        {/* ── Input ── */}
        <input
          ref={inputRef}
          type="email"
          className="flex-1 min-w-[140px] bg-transparent outline-none placeholder:text-muted-foreground text-base md:text-sm"
          value={inputValue}
          onChange={(e) => {
            setInputValue(e.target.value);
            if (error) setError("");
          }}
          onKeyDown={handleKeyDown}
          onPaste={handlePaste}
          onBlur={() => {
            // Auto-add on blur if valid
            if (inputValue.trim()) addEmail(inputValue);
          }}
          placeholder={value.length === 0 ? placeholder : ""}
          disabled={disabled}
        />
      </div>
      {error && (
        <p className="text-sm text-destructive">{error}</p>
      )}
    </div>
  );
}
