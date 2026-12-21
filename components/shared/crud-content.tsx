"use client";

import { ReactNode } from "react";
import { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/shared/data-table";
import { SortableDataTable } from "@/components/shared/sortable-data-table";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { PageHeader } from "@/components/shared/page-header";
import { useCrud } from "@/hooks/use-crud";
import { usePermission } from "@/hooks/use-permission";
import type { CrudService } from "@/lib/create-service";
import type { PageContentProps } from "@/types/shared";

// ============================================================
// Types
// ============================================================

/** Standard column-action interface used by all simple CRUD column factories */
export interface CrudColumnActions<TData> {
  onEdit: (item: TData) => void;
  onDelete: (item: TData) => void;
  onPublish?: (item: TData) => void;
  canEdit?: boolean;
}

/** Props passed to the renderFormDialog callback */
export interface CrudFormDialogRenderProps<TData, TFormData> {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editing: TData | null;
  onSubmit: (data: TFormData) => Promise<TData | void>;
}

interface CrudContentProps<TData, TFormData> extends PageContentProps {
  /** CRUD service instance */
  service: CrudService<TData, TFormData>;
  /** Permission prefix, e.g. "genders" → creates/edits/deletes */
  permissionPrefix: string;
  /** Column factory function */
  getColumns: (actions: CrudColumnActions<TData>) => ColumnDef<TData>[];
  /** Render prop for the form dialog */
  renderFormDialog: (
    props: CrudFormDialogRenderProps<TData, TFormData>,
  ) => ReactNode;
  /** Delete confirmation dialog title */
  deleteTitle: string;
  /** Function to build delete confirmation message from an item */
  getDeleteDescription: (item: TData) => string;
}

// ============================================================
// Component
// ============================================================

/**
 * Generic CRUD content page — eliminates boilerplate for simple
 * sortable CRUD modules (genders, positions, prefixes, etc.)
 *
 * Encapsulates: PageHeader + add button, SortableDataTable/DataTable,
 * FormDialog, and ConfirmDialog in one config-driven component.
 */
export function CrudContent<
  TData extends {
    id: number | string;
    name?: string;
    title?: string;
    publish?: boolean;
  },
  TFormData,
>({
  title,
  description,
  service,
  permissionPrefix,
  getColumns,
  renderFormDialog,
  deleteTitle,
  getDeleteDescription,
}: CrudContentProps<TData, TFormData>) {
  const { can } = usePermission();
  const {
    items,
    isLoading,
    dialogOpen,
    setDialogOpen,
    editing,
    handleCreate,
    handleEdit,
    handleSubmit,
    deleteTarget,
    handleDeleteClick,
    clearDeleteTarget,
    handleDeleteConfirm,
    handleSort,
    handlePublish,
  } = useCrud<TData, TFormData>({ service });

  const columns = getColumns({
    onEdit: handleEdit,
    onDelete: handleDeleteClick,
    onPublish: handlePublish,
    canEdit: can(`${permissionPrefix}.edit`),
  });

  return (
    <div className="space-y-6">
      <PageHeader title={title} description={description}>
        {can(`${permissionPrefix}.create`) && (
          <Button onClick={handleCreate}>เพิ่มข้อมูล</Button>
        )}
      </PageHeader>

      {can(`${permissionPrefix}.edit`) ? (
        <SortableDataTable
          columns={columns}
          data={items}
          loading={isLoading}
          searchable
          rowId={(row) => String(row.id)}
          onReorder={(orderedIds) => handleSort(orderedIds)}
        />
      ) : (
        <DataTable
          columns={columns}
          data={items}
          loading={isLoading}
          searchable
        />
      )}

      {renderFormDialog({
        open: dialogOpen,
        onOpenChange: setDialogOpen,
        editing,
        onSubmit: handleSubmit,
      })}

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && clearDeleteTarget()}
        title={deleteTitle}
        description={
          deleteTarget
            ? `${getDeleteDescription(deleteTarget)} การกระทำนี้ไม่สามารถย้อนกลับได้`
            : ""
        }
        confirmLabel="ลบ"
        variant="destructive"
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
}
