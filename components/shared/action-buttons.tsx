"use client";

import { Eye } from "lucide-react";
import { PencilEdit02Icon, Delete02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { usePermission } from "@/hooks/use-permission";

// ============================================================
// Types
// ============================================================

interface ActionButtonsProps<T> {
  item: T;
  onEdit: (item: T) => void;
  onDelete: (item: T) => void;
  /** Optional view callback — shows a 👁 button */
  onView?: (item: T) => void;
  /** Permission required to show edit button (e.g. "roles.edit") */
  editPermission?: string;
  /** Permission required to show delete button (e.g. "roles.delete") */
  deletePermission?: string;
  /** Permission required to show view button (e.g. "employees.view") */
  viewPermission?: string;
}

// ============================================================
// Component
// ============================================================

export function ActionButtons<T>({
  item,
  onEdit,
  onDelete,
  onView,
  editPermission,
  deletePermission,
  viewPermission,
}: ActionButtonsProps<T>) {
  const { can } = usePermission();

  const showView = onView && (!viewPermission || can(viewPermission));
  const showEdit = !editPermission || can(editPermission);
  const showDelete = !deletePermission || can(deletePermission);

  if (!showView && !showEdit && !showDelete) return null;

  return (
    <div className="flex justify-center gap-1">
      {showView && (
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="size-8"
              onClick={() => onView(item)}
            >
              <Eye className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>ดูข้อมูล</TooltipContent>
        </Tooltip>
      )}

      {showEdit && (
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="size-8"
              onClick={() => onEdit(item)}
            >
              <HugeiconsIcon
                icon={PencilEdit02Icon}
                size={16}
                strokeWidth={2}
              />
            </Button>
          </TooltipTrigger>
          <TooltipContent>แก้ไข</TooltipContent>
        </Tooltip>
      )}

      {showDelete && (
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="size-8 text-destructive hover:text-destructive"
              onClick={() => onDelete(item)}
            >
              <HugeiconsIcon icon={Delete02Icon} size={16} strokeWidth={2} />
            </Button>
          </TooltipTrigger>
          <TooltipContent>ลบ</TooltipContent>
        </Tooltip>
      )}
    </div>
  );
}
