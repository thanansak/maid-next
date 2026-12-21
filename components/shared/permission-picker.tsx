"use client";

import { useState, useCallback, useMemo } from "react";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { HugeiconsIcon } from "@hugeicons/react";
import { Search01Icon } from "@hugeicons/core-free-icons";
import type { Permission } from "@/types/permission";

// ============================================================
// Helpers
// ============================================================

const actionLabels: Record<string, string> = {
  view: "ดู",
  create: "เพิ่ม",
  edit: "แก้ไข",
  delete: "ลบ",
};

const actionOrder = ["view", "create", "edit", "delete"];

function getAction(name: string): string {
  return name.split(".").pop() ?? "";
}

function getShortLabel(name: string): string {
  const action = getAction(name);
  return actionLabels[action] || action;
}

function sortPermissions(permissions: Permission[]): Permission[] {
  return [...permissions].sort(
    (a, b) =>
      actionOrder.indexOf(getAction(a.name)) -
      actionOrder.indexOf(getAction(b.name)),
  );
}

interface GroupedPermissions {
  [groupLabel: string]: Permission[];
}

function groupPermissions(permissions: Permission[]): GroupedPermissions {
  return permissions.reduce((acc, perm) => {
    const label = perm.group_label || "อื่นๆ";
    if (!acc[label]) acc[label] = [];
    acc[label].push(perm);
    return acc;
  }, {} as GroupedPermissions);
}

// ============================================================
// Props
// ============================================================

interface PermissionPickerProps {
  permissions: Permission[];
  selectedPermissions: string[];
  onSelectionChange: (permissions: string[]) => void;
}

// ============================================================
// Main Component
// ============================================================

export function PermissionPicker({
  permissions,
  selectedPermissions,
  onSelectionChange,
}: PermissionPickerProps) {
  const [searchQuery, setSearchQuery] = useState("");

  const grouped = useMemo(() => groupPermissions(permissions), [permissions]);

  const isViewLocked = useCallback(
    (groupPerms: Permission[], permName: string): boolean => {
      if (getAction(permName) !== "view") return false;
      const group = permName.split(".")[0];
      const otherPerms = groupPerms.filter(
        (p) => p.name.startsWith(group + ".") && getAction(p.name) !== "view",
      );
      return otherPerms.some((p) => selectedPermissions.includes(p.name));
    },
    [selectedPermissions],
  );

  const togglePermission = useCallback(
    (name: string, groupPerms: Permission[]) => {
      const group = name.split(".")[0];
      const viewPerm = `${group}.view`;

      if (selectedPermissions.includes(name)) {
        if (isViewLocked(groupPerms, name)) return;
        onSelectionChange(selectedPermissions.filter((p) => p !== name));
      } else {
        const next = [...selectedPermissions, name];
        if (getAction(name) !== "view" && !next.includes(viewPerm)) {
          const hasViewPerm = groupPerms.some((p) => p.name === viewPerm);
          if (hasViewPerm) next.push(viewPerm);
        }
        onSelectionChange(next);
      }
    },
    [selectedPermissions, onSelectionChange, isViewLocked],
  );

  const toggleGroup = useCallback(
    (groupPerms: Permission[]) => {
      const names = groupPerms.map((p) => p.name);
      const allSelected = names.every((n) => selectedPermissions.includes(n));

      if (allSelected) {
        onSelectionChange(
          selectedPermissions.filter((p) => !names.includes(p)),
        );
      } else {
        onSelectionChange([
          ...selectedPermissions,
          ...names.filter((n) => !selectedPermissions.includes(n)),
        ]);
      }
    },
    [selectedPermissions, onSelectionChange],
  );

  const filtered = useMemo(() => {
    return Object.entries(grouped).filter(([groupLabel, perms]) => {
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        groupLabel.toLowerCase().includes(q) ||
        perms.some(
          (p) =>
            p.description?.toLowerCase().includes(q) ||
            p.name.toLowerCase().includes(q),
        )
      );
    });
  }, [grouped, searchQuery]);

  return (
    <div className="space-y-2">
      <Label className="text-sm font-medium">กำหนดสิทธิ์</Label>

      <InputGroup>
        <InputGroupAddon align="inline-start">
          <HugeiconsIcon icon={Search01Icon} strokeWidth={2} />
        </InputGroupAddon>
        <InputGroupInput
          placeholder="ค้นหาสิทธิ์..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </InputGroup>

      <ScrollArea className="h-64 pt-1.5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filtered.map(([groupLabel, perms]) => (
            <PermissionGroupCard
              key={groupLabel}
              groupLabel={groupLabel}
              permissions={perms}
              selectedPermissions={selectedPermissions}
              onTogglePermission={togglePermission}
              onToggleGroup={toggleGroup}
              isViewLocked={isViewLocked}
            />
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}

// ============================================================
// Sub-Components
// ============================================================

function PermissionPill({
  label,
  active,
  locked,
  onClick,
}: {
  label: string;
  active: boolean;
  locked?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={() => !locked && onClick()}
      className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm transition-colors ${
        locked
          ? "border-primary/50 bg-primary/5 text-primary/60 cursor-not-allowed"
          : active
            ? "border-primary bg-primary/5 text-primary cursor-pointer"
            : "border-border bg-background text-muted-foreground hover:bg-muted/50 cursor-pointer"
      }`}
    >
      <span
        className={`size-2 rounded-full ${
          active || locked ? "bg-primary" : "bg-muted-foreground/40"
        }`}
      />
      {label}
    </button>
  );
}

function PermissionGroupCard({
  groupLabel,
  permissions,
  selectedPermissions,
  onTogglePermission,
  onToggleGroup,
  isViewLocked,
}: {
  groupLabel: string;
  permissions: Permission[];
  selectedPermissions: string[];
  onTogglePermission: (name: string, perms: Permission[]) => void;
  onToggleGroup: (perms: Permission[]) => void;
  isViewLocked: (perms: Permission[], name: string) => boolean;
}) {
  const sorted = sortPermissions(permissions);
  const allSelected = sorted.every((p) => selectedPermissions.includes(p.name));

  return (
    <div className="rounded-xl border bg-muted/30 p-4 space-y-3">
      <p className="text-sm font-semibold text-foreground">{groupLabel}</p>
      <div className="flex flex-wrap gap-2">
        <PermissionPill
          label="ทั้งหมด"
          active={allSelected}
          onClick={() => onToggleGroup(sorted)}
        />
        {sorted.map((perm) => (
          <PermissionPill
            key={perm.name}
            label={getShortLabel(perm.name)}
            active={selectedPermissions.includes(perm.name)}
            locked={isViewLocked(sorted, perm.name)}
            onClick={() => onTogglePermission(perm.name, sorted)}
          />
        ))}
      </div>
    </div>
  );
}
