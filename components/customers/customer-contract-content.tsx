"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/shared/data-table";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { PageHeader } from "@/components/shared/page-header";
import { CustomerContractFormDialog } from "@/components/customers/customer-contract-form-dialog";
import { getCustomerContractColumns } from "@/components/customers/customer-contract-columns";
import { customerContractService } from "@/services/customer-contract";
import { customerPropertyService } from "@/services/customer-property";
import { useCrud } from "@/hooks/use-crud";
import { usePermission } from "@/hooks/use-permission";
import type { CustomerContractData, CustomerContractFormData } from "@/types/customer-contract";
import type { CustomerPropertyData } from "@/types/customer-property";
import type { PageContentProps } from "@/types/shared";

// ============================================================
// Customer Contract Content
// ============================================================

export function CustomerContractContent({ title, description }: PageContentProps) {
  const { can } = usePermission();

  const {
    items: contracts,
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
    handlePublish,
  } = useCrud<CustomerContractData, CustomerContractFormData>({
    service: customerContractService,
  });

  // Load properties for dropdown
  const {
    items: properties,
  } = useCrud<CustomerPropertyData, { customer_id: string }>({
    service: customerPropertyService as Parameters<typeof useCrud<CustomerPropertyData, { customer_id: string }>>[0]["service"],
  });

  const propertyOptions = useMemo(() => {
    const usedPropertyIds = new Set(
      contracts
        .filter((c) => c.id !== editing?.id)
        .map((c) => c.property_id)
        .filter(Boolean)
    );

    return properties
      .filter((p) => p.publish)
      .filter((p) => !usedPropertyIds.has(p.id))
      .map((p) => ({
        value: p.id,
        label: p.project_name ?? ((`${p.house_no ?? ""} ${p.district ?? ""}`).trim() || p.id),
      }));
  }, [properties, contracts, editing]);

  // propertyMap ใช้ทุก property ที่ publish (สำหรับโชว์ชื่อในตาราง)
  const propertyMap = useMemo(
    () => Object.fromEntries(
      properties
        .filter((p) => p.publish)
        .map((p) => [
          p.id,
          p.project_name ?? ((`${p.house_no ?? ""} ${p.district ?? ""}`).trim() || p.id),
        ])
    ),
    [properties]
  );

  const columns = useMemo(
    () =>
      getCustomerContractColumns({
        onEdit:   handleEdit,
        onDelete: handleDeleteClick,
        onPublish: handlePublish,
        canEdit:  can("customer_contracts.edit"),
        propertyMap,
      }),
    [handleEdit, handleDeleteClick, handlePublish, can, propertyMap]
  );

  return (
    <div className="space-y-6">
      <PageHeader title={title} description={description}>
        {can("customer_contracts.create") && (
          <Button onClick={handleCreate}>เพิ่มข้อมูล</Button>
        )}
      </PageHeader>

      <DataTable
        columns={columns}
        data={contracts}
        loading={isLoading}
        searchable
      />

      {/* Form Dialog */}
      <CustomerContractFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        contract={editing}
        propertyOptions={propertyOptions}
        onSubmit={handleSubmit}
      />

      {/* Confirm Delete */}
      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && clearDeleteTarget()}
        title="ลบสัญญาจ้าง"
        description={`คุณต้องการลบสัญญา "${deleteTarget?.code} - ${deleteTarget?.title ?? ""}" ใช่หรือไม่? การกระทำนี้ไม่สามารถย้อนกลับได้`}
        confirmLabel="ลบ"
        variant="destructive"
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
}
