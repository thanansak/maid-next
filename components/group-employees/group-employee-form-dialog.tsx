"use client";

import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { DialogContainerProvider } from "@/components/ui/combobox";
import { ComboboxMultiSelect } from "@/components/shared/combobox-select";
import type { ComboboxOption } from "@/types/shared";

// ============================================================
// Types
// ============================================================

interface GroupEmployeeManageDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projectName: string;
  /** IDs of employees currently in THIS work assignment */
  currentEmployeeIds: string[];
  /** Options: employees available for this work assignment */
  availableOptions: ComboboxOption[];
  /** Max number of employees allowed (from headcount), null = no limit */
  maxEmployees?: number | null;
  onSave: (newEmployeeIds: string[]) => Promise<void>;
}

// ============================================================
// Component
// ============================================================

export function GroupEmployeeManageDialog({
  open,
  onOpenChange,
  projectName,
  currentEmployeeIds,
  availableOptions,
  maxEmployees,
  onSave,
}: GroupEmployeeManageDialogProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const portalContainerRef = useRef<HTMLDivElement | null>(null);

  // Sync selected IDs when dialog opens or current employees change
  useEffect(() => {
    if (open) {
      setSelectedIds(currentEmployeeIds);
    }
  }, [open, currentEmployeeIds]);

  const hasChanges = (() => {
    const currentSet = new Set(currentEmployeeIds);
    const newSet = new Set(selectedIds);
    if (currentSet.size !== newSet.size) return true;
    for (const id of currentSet) if (!newSet.has(id)) return true;
    return false;
  })();

  const isOverLimit = maxEmployees != null && selectedIds.length > maxEmployees;
  const isAtLimit = maxEmployees != null && selectedIds.length >= maxEmployees;

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await onSave(selectedIds);
      onOpenChange(false);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md overflow-visible flex flex-col max-h-[90vh]">
        <DialogHeader className="shrink-0">
          <DialogTitle>จัดการพนักงาน</DialogTitle>
          <DialogDescription>{projectName}</DialogDescription>
        </DialogHeader>

        <DialogContainerProvider containerRef={portalContainerRef}>
          <div className="overflow-y-auto flex-1 -mx-6 px-6">
            <div className="py-0.5 space-y-4">
              {maxEmployees != null && (
                <p className={`text-sm ${
                  isOverLimit ? "text-destructive font-medium" :
                  isAtLimit ? "text-amber-600" :
                  "text-muted-foreground"
                }`}>
                  พนักงานที่เลือก {selectedIds.length}/{maxEmployees} คน
                  {isOverLimit && " (เกินจำนวนที่กำหนด)"}
                </p>
              )}
              <ComboboxMultiSelect
                label="พนักงาน"
                options={availableOptions}
                values={selectedIds}
                onValuesChange={setSelectedIds}
                placeholder="— พิมพ์เพื่อค้นหาพนักงาน —"
              />

              <div className="flex justify-end gap-2 pt-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onOpenChange(false)}
                >
                  ยกเลิก
                </Button>
                <Button
                  size="sm"
                  disabled={!hasChanges || isSaving || isOverLimit}
                  onClick={handleSave}
                >
                  {isSaving ? "กำลังบันทึก..." : "บันทึก"}
                </Button>
              </div>
            </div>
          </div>
        </DialogContainerProvider>

        {/* Combobox dropdowns portal here */}
        <div
          ref={portalContainerRef}
          className="absolute inset-x-0 top-0 bottom-auto pointer-events-none *:pointer-events-auto overflow-visible"
          style={{ height: 0 }}
        />
      </DialogContent>
    </Dialog>
  );
}
