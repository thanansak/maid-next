"use client";

import { useState, useMemo, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Row } from "@tanstack/react-table";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/shared/data-table";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { PageHeader } from "@/components/shared/page-header";
import { CustomerPropertyFormDialog } from "@/components/customers/customer-property-form-dialog";
import { PropertySubTable } from "@/components/customers/property-sub-table";
import { getCustomerColumns } from "@/components/customers/customer-columns";
import { customerService } from "@/services/customer";
import { customerPropertyService } from "@/services/customer-property";
import { useCrud } from "@/hooks/use-crud";
import { usePermission } from "@/hooks/use-permission";
import type { CustomerData, CustomerFormData } from "@/types/customer";
import type { CustomerPropertyData, CustomerPropertyFormData } from "@/types/customer-property";
import type { ComboboxOption, PageContentProps } from "@/types/shared";

// ============================================================
// Customer Content (Client Component)
// ============================================================

export function CustomerContent({ title, description }: PageContentProps) {
  const router = useRouter();
  const { can } = usePermission();

  const {
    items: customers,
    isLoading,
    deleteTarget,
    handleDeleteClick,
    clearDeleteTarget,
    handleDeleteConfirm,
    handlePublish,
    refresh,
  } = useCrud<CustomerData, CustomerFormData>({ service: customerService });

  // ── Property CRUD state ──────────────────────────────────
  const [propertyDialogOpen, setPropertyDialogOpen] = useState(false);
  const [editingProperty, setEditingProperty] = useState<CustomerPropertyData | null>(null);
  const [activeCustomerId, setActiveCustomerId] = useState<string>("");
  const [deletePropertyTarget, setDeletePropertyTarget] = useState<CustomerPropertyData | null>(null);

  const handleAddProperty = useCallback((customerId: string) => {
    setActiveCustomerId(customerId);
    setEditingProperty(null);
    setPropertyDialogOpen(true);
  }, []);

  const handleEditProperty = useCallback((property: CustomerPropertyData) => {
    setActiveCustomerId(property.customer_id);
    setEditingProperty(property);
    setPropertyDialogOpen(true);
  }, []);

  const handleDeletePropertyClick = useCallback((property: CustomerPropertyData) => {
    setDeletePropertyTarget(property);
  }, []);

  const handleSubmitProperty = useCallback(async (data: CustomerPropertyFormData) => {
    try {
      if (editingProperty) {
        await customerPropertyService.update(editingProperty.id, data);
      } else {
        await customerPropertyService.create(data);
      }
      setPropertyDialogOpen(false);
      refresh();
    } catch {
      toast.error("บันทึกไม่สำเร็จ กรุณาลองอีกครั้ง");
    }
  }, [editingProperty, refresh]);

  const handleDeletePropertyConfirm = useCallback(async () => {
    if (deletePropertyTarget) {
      try {
        await customerPropertyService.delete(deletePropertyTarget.id);
        toast.success("ลบสถานที่สำเร็จ");
        setDeletePropertyTarget(null);
        refresh();
      } catch {
        toast.error("ลบไม่สำเร็จ กรุณาลองอีกครั้ง");
      }
    }
  }, [deletePropertyTarget, refresh]);

  const customerOptions: ComboboxOption[] = useMemo(() => {
    const customer = customers.find((c) => c.id === activeCustomerId);
    return customer
      ? [{ value: customer.id, label: `${customer.first_name} ${customer.last_name}` }]
      : [];
  }, [customers, activeCustomerId]);

  // ── Columns ──────────────────────────────────────────────
  const columns = useMemo(
    () =>
      getCustomerColumns({
        onView:  (c) => router.push(`/customers/${c.id}/view`),
        onEdit:  (c) => router.push(`/customers/${c.id}`),
        onDelete: handleDeleteClick,
        onPublish: handlePublish,
        canEdit: can("customers.edit"),
      }),
    [router, handleDeleteClick, handlePublish, can]
  );

  // ── Render sub-component for expanded rows ───────────────
  const renderSubComponent = useCallback(
    ({ row }: { row: Row<CustomerData> }) => (
      <PropertySubTable
        customer={row.original}
        onEditProperty={handleEditProperty}
        onDeleteProperty={handleDeletePropertyClick}
        onAddProperty={handleAddProperty}
      />
    ),
    [handleEditProperty, handleDeletePropertyClick, handleAddProperty]
  );

  return (
    <div className="space-y-6">
      <PageHeader title={title} description={description}>
        {can("customers.create") && (
          <Button onClick={() => router.push("/customers/create")}>
            เพิ่มข้อมูล
          </Button>
        )}
      </PageHeader>

      <DataTable
        columns={columns}
        data={customers}
        loading={isLoading}
        searchable
        getRowCanExpand={(row) => (row.original.properties?.length ?? 0) > 0}
        renderSubComponent={renderSubComponent}
      />

      {/* Customer Delete Dialog */}
      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && clearDeleteTarget()}
        title="ลบลูกค้า"
        description={`คุณต้องการลบ "${deleteTarget?.first_name} ${deleteTarget?.last_name}" ใช่หรือไม่? การกระทำนี้ไม่สามารถย้อนกลับได้`}
        confirmLabel="ลบ"
        variant="destructive"
        onConfirm={handleDeleteConfirm}
      />

      {/* Property Form Dialog */}
      <CustomerPropertyFormDialog
        open={propertyDialogOpen}
        onOpenChange={setPropertyDialogOpen}
        property={editingProperty}
        customerOptions={customerOptions}
        hideCustomerSelect
        onSubmit={(data) => handleSubmitProperty({ ...data, customer_id: activeCustomerId })}
      />

      {/* Property Delete Dialog */}
      <ConfirmDialog
        open={!!deletePropertyTarget}
        onOpenChange={(open) => !open && setDeletePropertyTarget(null)}
        title="ลบสถานที่"
        description="คุณต้องการลบรายการนี้ใช่หรือไม่? การกระทำนี้ไม่สามารถย้อนกลับได้"
        confirmLabel="ลบ"
        variant="destructive"
        onConfirm={handleDeletePropertyConfirm}
      />
    </div>
  );
}
