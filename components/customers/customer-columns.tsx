"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { ActionButtons } from "@/components/shared/action-buttons";
import { ChevronRightIcon, ChevronDownIcon } from "lucide-react";
import type { CustomerData } from "@/types/customer";

// ============================================================
// Column Definitions
// ============================================================

interface ColumnActions {
  onEdit:    (customer: CustomerData) => void;
  onDelete:  (customer: CustomerData) => void;
  onView?:   (customer: CustomerData) => void;
  onPublish?: (customer: CustomerData) => void;
  canEdit?:  boolean;
}

export function getCustomerColumns({
  onEdit,
  onDelete,
  onView,
  onPublish,
  canEdit = false,
}: ColumnActions): ColumnDef<CustomerData>[] {
  return [
    {
      id: "expand",
      header: "",
      meta: { width: "40px" },
      cell: ({ row }) => {
        if (!row.getCanExpand()) return null;
        return (
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={row.getToggleExpandedHandler()}
          >
            {row.getIsExpanded() ? (
              <ChevronDownIcon className="h-4 w-4" />
            ) : (
              <ChevronRightIcon className="h-4 w-4" />
            )}
          </Button>
        );
      },
    },
    {
      accessorKey: "first_name",
      header: "ชื่อ",
      cell: ({ row }) => (
        <span>
          {row.original.first_name} {row.original.last_name}
          {row.original.nickname && (
            <span className="ml-1 text-muted-foreground text-xs">
              ({row.original.nickname})
            </span>
          )}
        </span>
      ),
    },
    {
      id: "properties_count",
      header: "โครงการ",
      meta: { width: "10%" },
      cell: ({ row }) => {
        const count = row.original.properties?.length ?? 0;
        return (
          <div className="flex items-center justify-center">
            <Badge variant="secondary">{count} แห่ง</Badge>
          </div>
        );
      },
    },
    {
      accessorKey: "phone_number",
      header: "เบอร์โทร",
      meta: { width: "15%" },
    },
    {
      accessorKey: "line_id",
      header: "Line ID",
      meta: { width: "12%" },
      cell: ({ row }) => row.original.line_id ?? "-",
    },
    {
      accessorKey: "publish",
      header: "สถานะ",
      meta: { width: "10%" },
      cell: ({ row }) => {
        const publish = row.getValue("publish") as boolean;
        if (canEdit && onPublish) {
          return (
            <div className="flex items-center justify-center">
              <Switch
                checked={publish}
                onCheckedChange={() => onPublish(row.original)}
              />
            </div>
          );
        }
        return (
          <div className="flex items-center justify-center">
            <Badge variant={publish ? "default" : "destructive"}>
              {publish ? "เผยแพร่" : "ไม่เผยแพร่"}
            </Badge>
          </div>
        );
      },
    },
    {
      id: "actions",
      header: "จัดการ",
      meta: { width: "10%" },
      cell: ({ row }) => (
        <ActionButtons
          item={row.original}
          onView={onView}
          onEdit={onEdit}
          onDelete={onDelete}
          viewPermission="customers.view"
          editPermission="customers.edit"
          deletePermission="customers.delete"
        />
      ),
    },
  ];
}
