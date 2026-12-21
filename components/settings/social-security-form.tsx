"use client";

import { Button } from "@/components/ui/button";
import { SortableDataTable } from "@/components/shared/sortable-data-table";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { getSocialSecurityContributionColumns } from "@/components/settings/social-security-contribution-columns";
import { SocialSecurityContributionFormDialog } from "@/components/settings/social-security-contribution-form-dialog";
import { socialSecurityContributionService } from "@/services/social-security-contribution";
import { useCrud } from "@/hooks/use-crud";
import { formatCurrency } from "@/lib/format";
import type {
  SocialSecurityContributionData,
  SocialSecurityContributionFormData,
} from "@/types/social-security-contribution";

// ============================================================
// Component
// ============================================================

export function SocialSecurityForm() {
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
  } = useCrud<SocialSecurityContributionData, SocialSecurityContributionFormData>({
    service: socialSecurityContributionService,
  });

  const columns = getSocialSecurityContributionColumns({
    onEdit: handleEdit,
    onDelete: handleDeleteClick,
    onPublish: handlePublish,
    canEdit: true,
  });

  const deleteLabel = deleteTarget
    ? `${formatCurrency(deleteTarget.salary_start)} — ${formatCurrency(deleteTarget.salary_end)}`
    : "";

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-medium">ตารางเงินประกันสังคม</h3>
          <p className="text-sm text-muted-foreground">
            กำหนดอัตราเงินสมทบตามช่วงเงินเดือน
          </p>
        </div>
        <Button onClick={handleCreate}>เพิ่มข้อมูล</Button>
      </div>

      <SortableDataTable
        columns={columns}
        data={items}
        loading={isLoading}
        rowId={(row) => row.id}
        onReorder={(orderedIds) => handleSort(orderedIds)}
      />

      <SocialSecurityContributionFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        item={editing}
        onSubmit={handleSubmit}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && clearDeleteTarget()}
        title="ลบขั้นเงินประกันสังคม"
        description={`คุณต้องการลบช่วง "${deleteLabel}" ใช่หรือไม่? การกระทำนี้ไม่สามารถย้อนกลับได้`}
        confirmLabel="ลบ"
        variant="destructive"
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
}
