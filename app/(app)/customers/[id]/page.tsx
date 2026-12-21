"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { ContentTabs } from "@/components/shared/content-tabs";
import { CustomerForm } from "@/components/customers/customer-form";
import { CustomerPropertyFormDialog } from "@/components/customers/customer-property-form-dialog";
import { getCustomerPropertyColumns } from "@/components/customers/customer-property-columns";
import { CustomerContractsTab } from "@/components/customers/customer-contracts-tab";
import { DataTable } from "@/components/shared/data-table";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Button } from "@/components/ui/button";
import { PageLoading } from "@/components/shared/page-loading";
import { PageHeader } from "@/components/shared/page-header";
import { customerService } from "@/services/customer";
import { customerPropertyService } from "@/services/customer-property";
import { useCrud } from "@/hooks/use-crud";
import { usePermission } from "@/hooks/use-permission";
import type { CustomerData } from "@/types/customer";
import type { CustomerPropertyData, CustomerPropertyFormData } from "@/types/customer-property";
import type { ComboboxOption } from "@/types/shared";

// ============================================================
// Edit Customer Page — tabs: ข้อมูลทั่วไป | สถานที่ | สัญญาจ้าง
// ============================================================

export default function EditCustomerPage() {
  const params = useParams();
  const id = params?.id as string;
  const { can } = usePermission();

  const [customer, setCustomer] = useState<CustomerData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    customerService
      .getAll()
      .then((res) => {
        const found = (res.data as CustomerData[]).find((c) => c.id === id);
        setCustomer(found ?? null);
      })
      .finally(() => setIsLoading(false));
  }, [id]);

  // ── CustomerProperty CRUD ────────────────────────────────
  const {
    items: properties,
    isLoading: isLoadingProperties,
    dialogOpen: propertyDialogOpen,
    setDialogOpen: setPropertyDialogOpen,
    editing: editingProperty,
    handleCreate: handleCreateProperty,
    handleEdit: handleEditProperty,
    handleSubmit: handleSubmitProperty,
    deleteTarget: deletePropertyTarget,
    handleDeleteClick: handleDeletePropertyClick,
    handleDeleteConfirm: handleDeletePropertyConfirm,
    handlePublish: handlePublishProperty,
  } = useCrud<CustomerPropertyData, CustomerPropertyFormData>({
    service: customerPropertyService,
  });

  const myProperties = useMemo(
    () => properties.filter((p) => p.customer_id === id),
    [properties, id]
  );

  const customerOptions: ComboboxOption[] = useMemo(
    () =>
      customer
        ? [{ value: customer.id, label: `${customer.first_name} ${customer.last_name}` }]
        : [],
    [customer]
  );

  const propertyColumns = useMemo(
    () =>
      getCustomerPropertyColumns({
        onEdit: handleEditProperty,
        onDelete: handleDeletePropertyClick,
        onPublish: handlePublishProperty,
        canEdit: can("customer_properties.edit"),
      }),
    [handleEditProperty, handleDeletePropertyClick, handlePublishProperty, can]
  );

  if (isLoading) return <PageLoading fullScreen />;

  return (
    <div className="space-y-6">
      <PageHeader title="แก้ไขข้อมูลลูกค้า" description={customer ? `${customer.first_name} ${customer.last_name}` : "ไม่พบข้อมูลลูกค้า"} />

      {/* Tabs */}
      <ContentTabs
        hashSync
        tabs={[
          {
            value: "general",
            label: "ข้อมูลทั่วไป",
            content: customer ? <CustomerForm customer={customer} /> : null,
          },
          {
            value: "properties",
            label: "สถานที่",
            content: (
              <div className="space-y-4">
                {can("customer_properties.create") && (
                  <div className="flex justify-end">
                    <Button size="sm" onClick={handleCreateProperty}>
                      เพิ่มที่พัก
                    </Button>
                  </div>
                )}
                <DataTable
                  columns={propertyColumns}
                  data={myProperties}
                  loading={isLoadingProperties}
                  searchable
                />
              </div>
            ),
          },
          {
            value: "contracts",
            label: "สัญญาจ้าง",
            content: <CustomerContractsTab customerId={id} />,
          },
        ]}
      />

      {/* Property Dialog */}
      <CustomerPropertyFormDialog
        open={propertyDialogOpen}
        onOpenChange={setPropertyDialogOpen}
        property={editingProperty}
        customerOptions={customerOptions}
        hideCustomerSelect
        onSubmit={(data) => handleSubmitProperty({ ...data, customer_id: id })}
      />

      <ConfirmDialog
        open={!!deletePropertyTarget}
        onOpenChange={(open) =>
          !open && handleDeletePropertyClick(null as unknown as CustomerPropertyData)
        }
        title="ลบสถานที่"
        description="คุณต้องการลบรายการนี้ใช่หรือไม่? การกระทำนี้ไม่สามารถย้อนกลับได้"
        confirmLabel="ลบ"
        variant="destructive"
        onConfirm={handleDeletePropertyConfirm}
      />
    </div>
  );
}
