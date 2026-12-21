"use client";

import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/shared/data-table";
import { PageHeader } from "@/components/shared/page-header";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { getPermissionColumns } from "@/components/permissions/permission-columns";
import { PermissionFormDialog } from "@/components/permissions/permission-form-dialog";
import { permissionService } from "@/services/permission";
import { useCrud } from "@/hooks/use-crud";
import { usePermission } from "@/hooks/use-permission";
import type { Permission, PermissionFormData } from "@/types/permission";
import type { PermissionBatchFormData } from "@/types/permission";
import type { PageContentProps } from "@/types/shared";
import { useCallback } from "react";
import { toast } from "sonner";

// ============================================================
// Permission Content (Client Component)
// ============================================================

export function PermissionContent({ title, description }: PageContentProps) {
  const { can } = usePermission();
  const {
    items: permissions,
    isLoading,
    refresh,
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
  } = useCrud<Permission, PermissionFormData>({ service: permissionService });

  const handleBatchSubmit = useCallback(
    async (data: PermissionBatchFormData) => {
      await permissionService.batchCreate(data);
      toast.success("เพิ่ม Permissions สำเร็จ");
      refresh();
    },
    [refresh],
  );

  const columns = getPermissionColumns({
    onEdit: handleEdit,
    onDelete: handleDeleteClick,
  });

  return (
    <div className="space-y-6">
      <PageHeader title={title} description={description}>
        {can("permissions.create") && (
          <Button onClick={handleCreate}>เพิ่มข้อมูล</Button>
        )}
      </PageHeader>

      <DataTable
        columns={columns}
        data={permissions}
        loading={isLoading}
        searchable
      />

      <PermissionFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        permission={editing}
        onSubmit={handleSubmit}
        onBatchSubmit={handleBatchSubmit}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && clearDeleteTarget()}
        title="ลบ Permission"
        description={`คุณต้องการลบ "${deleteTarget?.name}" ใช่หรือไม่? การกระทำนี้ไม่สามารถย้อนกลับได้`}
        confirmLabel="ลบ"
        variant="destructive"
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
}
