"use client";

import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/shared/data-table";
import { PageHeader } from "@/components/shared/page-header";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { getUserColumns } from "@/components/users/user-columns";
import { UserFormDialog } from "@/components/users/user-form-dialog";
import { userService } from "@/services/user";
import { useCrud } from "@/hooks/use-crud";
import { usePermission } from "@/hooks/use-permission";
import type { UserData, UserFormData } from "@/types/user";
import type { PageContentProps } from "@/types/shared";

// ============================================================
// User Content (Client Component)
// ============================================================

export function UserContent({ title, description }: PageContentProps) {
  const { can } = usePermission();
  const {
    items: users,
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
  } = useCrud<UserData, UserFormData>({ service: userService });

  const columns = getUserColumns({
    onEdit: handleEdit,
    onDelete: handleDeleteClick,
  });

  return (
    <div className="space-y-6">
      <PageHeader title={title} description={description}>
        {can("users.create") && (
          <Button onClick={handleCreate}>เพิ่มข้อมูล</Button>
        )}
      </PageHeader>

      <DataTable
        columns={columns}
        data={users}
        loading={isLoading}
        searchable
      />

      <UserFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        user={editing}
        onSubmit={handleSubmit}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && clearDeleteTarget()}
        title="ลบผู้ใช้งาน"
        description={`คุณต้องการลบ "${deleteTarget?.name}" ใช่หรือไม่? การกระทำนี้ไม่สามารถย้อนกลับได้`}
        confirmLabel="ลบ"
        variant="destructive"
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
}
