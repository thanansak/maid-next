"use client";

import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/shared/data-table";
import { PageHeader } from "@/components/shared/page-header";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { getRoleColumns } from "@/components/roles/role-columns";
import { RoleFormDialog } from "@/components/roles/role-form-dialog";
import { roleService } from "@/services/role";
import { useCrud } from "@/hooks/use-crud";
import { usePermission } from "@/hooks/use-permission";
import type { Role, RoleFormData } from "@/types/role";
import type { PageContentProps } from "@/types/shared";

// ============================================================
// Role Content (Client Component)
// ============================================================

export function RoleContent({ title, description }: PageContentProps) {
  const { can } = usePermission();
  const {
    items: roles,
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
  } = useCrud<Role, RoleFormData>({ service: roleService });

  const columns = getRoleColumns({
    onEdit: handleEdit,
    onDelete: handleDeleteClick,
  });

  return (
    <div className="space-y-6">
      <PageHeader title={title} description={description}>
        {can("roles.create") && (
          <Button onClick={handleCreate}>เพิ่มข้อมูล</Button>
        )}
      </PageHeader>

      <DataTable
        columns={columns}
        data={roles}
        loading={isLoading}
        searchable
      />

      <RoleFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        role={editing}
        onSubmit={handleSubmit}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && clearDeleteTarget()}
        title="ลบบทบาท"
        description={`คุณต้องการลบ "${deleteTarget?.name}" ใช่หรือไม่? การกระทำนี้ไม่สามารถย้อนกลับได้`}
        confirmLabel="ลบ"
        variant="destructive"
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
}
