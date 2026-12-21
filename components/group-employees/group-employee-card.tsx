"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { usePermission } from "@/hooks/use-permission";

// ============================================================
// Types
// ============================================================

export interface GroupedWorkAssignment {
  workAssignmentId: string;
  projectName: string;
  customerName: string;
  logoUrl: string | null;
  headcount: number | null;
  employeeCount: number;
  employees: {
    groupEmployeeId: string;
    employeeId: string;
    fullName: string;
  }[];
}

interface GroupEmployeeCardProps {
  group: GroupedWorkAssignment;
  onManage: (workAssignmentId: string) => void;
}

// ============================================================
// Placeholder Icon
// ============================================================

function BuildingIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="4" y="2" width="16" height="20" rx="2" />
      <path d="M9 22v-4h6v4" />
      <path d="M8 6h.01M16 6h.01M12 6h.01M8 10h.01M16 10h.01M12 10h.01M8 14h.01M16 14h.01M12 14h.01" />
    </svg>
  );
}

// ============================================================
// Card Component — Image Card Style
// ============================================================

export function GroupEmployeeCard({ group, onManage }: GroupEmployeeCardProps) {
  const { can } = usePermission();

  return (
    <Card className="flex flex-col p-3 gap-3 overflow-hidden">
      {/* ── Image / Logo Area ──────────────── */}
      <div className="w-full">
        {group.logoUrl ? (
          <img
            src={group.logoUrl}
            alt={group.projectName}
            className="aspect-square w-full rounded-lg object-cover"
          />
        ) : (
          <div className="flex aspect-square w-full items-center justify-center rounded-lg bg-muted">
            <BuildingIcon className="h-10 w-10 text-muted-foreground/30" />
          </div>
        )}
      </div>

      {/* ── Title + Customer + Badge ───────────── */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <CardTitle className="text-sm leading-tight line-clamp-2">
            {group.projectName}
          </CardTitle>
          <p className="text-xs text-muted-foreground truncate mt-0.5">
            คุณ{group.customerName} (ลูกค้า)
          </p>
        </div>
        <Badge
          variant={
            group.headcount != null && group.employeeCount >= group.headcount
              ? "default"
              : "secondary"
          }
          className="shrink-0 text-[11px]"
        >
          {group.headcount != null
            ? `${group.employeeCount}/${group.headcount} คน`
            : `${group.employeeCount} คน`}
        </Badge>
      </div>

      {/* ── Employee names ─────────────────── */}
      <p className="text-xs text-muted-foreground line-clamp-2 flex-1">
        {group.employees.length > 0
          ? group.employees.map((e) => e.fullName).join(", ")
          : "ยังไม่มีพนักงาน"}
      </p>

      {/* ── Button ─────────────────────────── */}
      {can("group_employees.edit") && (
        <Button
          className="w-full"
          variant="outline"
          size="sm"
          onClick={() => onManage(group.workAssignmentId)}
        >
          จัดการพนักงาน
        </Button>
      )}
    </Card>
  );
}
