"use client";

import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
  useComboboxAnchor,
} from "@/components/ui/combobox";
import { Label } from "@/components/ui/label";

// ============================================================
// Types
// ============================================================

export type { ComboboxOption } from "@/types/shared";
import type { ComboboxOption } from "@/types/shared";

interface ComboboxSelectProps {
  options: ComboboxOption[];
  value?: string;
  onValueChange?: (value: string) => void;
  label?: string;
  placeholder?: string;
  emptyText?: string;
  disabled?: boolean;
  required?: boolean;
  error?: string;
  className?: string;
}

// ============================================================
// Single-Select Component
// ============================================================

export function ComboboxSelect({
  options,
  value,
  onValueChange,
  label,
  placeholder = "— เลือก —",
  emptyText = "ไม่พบข้อมูล",
  disabled = false,
  required = false,
  error,
  className,
}: ComboboxSelectProps) {
  const selectedOption = options.find((o) => o.value === value) ?? null;

  const combobox = (
    <Combobox
      items={options}
      itemToStringValue={(option) => option.value}
      itemToStringLabel={(option) => option.label}
      isItemEqualToValue={(a, b) => a.value === b.value}
      value={selectedOption}
      onValueChange={(val) => {
        onValueChange?.(val?.value ?? "");
      }}
    >
      <ComboboxInput
        placeholder={placeholder}
        disabled={disabled}
        className={
          error ? `${className ?? ""} ring-destructive ring-1` : className
        }
        showClear={!!value}
      />
      <ComboboxContent>
        <ComboboxEmpty>{emptyText}</ComboboxEmpty>
        <ComboboxList>
          {(option: ComboboxOption) => (
            <ComboboxItem key={option.value} value={option}>
              <div>
                <span>{option.label}</span>
                {option.description && (
                  <span className="ml-2 text-muted-foreground">
                    — {option.description}
                  </span>
                )}
              </div>
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );

  if (!label && !error) return combobox;

  return (
    <div className="space-y-2">
      {label && (
        <Label>
          {label}
          {required && <span className="text-destructive">*</span>}
        </Label>
      )}
      {combobox}
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}

// ============================================================
// Multi-Select Component (Chips)
// Uses ComboboxValue render function — shadcn "Multiple" pattern
// ============================================================

interface ComboboxMultiSelectProps {
  options: ComboboxOption[];
  values: string[];
  onValuesChange: (values: string[]) => void;
  label?: string;
  placeholder?: string;
  emptyText?: string;
  disabled?: boolean;
  required?: boolean;
  error?: string;
}

export function ComboboxMultiSelect({
  options,
  values,
  onValuesChange,
  label,
  placeholder = "— พิมพ์เพื่อค้นหา —",
  emptyText = "ไม่พบข้อมูล",
  disabled = false,
  required = false,
  error,
}: ComboboxMultiSelectProps) {
  const anchor = useComboboxAnchor();
  const selectedOptions = options.filter((o) => values.includes(o.value));

  const combobox = (
    <Combobox
      multiple
      autoHighlight
      items={options}
      itemToStringValue={(option) => option.value}
      itemToStringLabel={(option) => option.label}
      isItemEqualToValue={(a, b) => a.value === b.value}
      value={selectedOptions}
      onValueChange={(vals) => {
        onValuesChange(vals.map((v) => v.value));
      }}
    >
      <ComboboxChips
        ref={anchor}
        className={error ? "ring-destructive ring-1" : undefined}
      >
        <ComboboxValue>
          {(chips: ComboboxOption[]) => (
            <>
              {chips.map((chip) => (
                <ComboboxChip key={chip.value}>{chip.label}</ComboboxChip>
              ))}
              <ComboboxChipsInput
                placeholder={chips.length === 0 ? placeholder : ""}
                disabled={disabled}
              />
            </>
          )}
        </ComboboxValue>
      </ComboboxChips>
      <ComboboxContent anchor={anchor} side="bottom" sideOffset={8}>
        <ComboboxEmpty>{emptyText}</ComboboxEmpty>
        <ComboboxList>
          {(option: ComboboxOption) => (
            <ComboboxItem key={option.value} value={option}>
              <div>
                <span>{option.label}</span>
                {option.description && (
                  <span className="ml-2 text-muted-foreground">
                    — {option.description}
                  </span>
                )}
              </div>
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );

  if (!label && !error) return combobox;

  return (
    <div className="space-y-2">
      {label && (
        <Label>
          {label}
          {required && <span className="text-destructive">*</span>}
        </Label>
      )}
      {combobox}
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
