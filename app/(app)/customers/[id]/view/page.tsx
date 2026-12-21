"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ContentTabs } from "@/components/shared/content-tabs";
import { CustomerDetailView } from "@/components/customers/customer-detail-view";
import { CustomerContractsTab } from "@/components/customers/customer-contracts-tab";
import { getCustomerPropertyColumns } from "@/components/customers/customer-property-columns";
import { DataTable } from "@/components/shared/data-table";
import { Button } from "@/components/ui/button";
import { PageLoading } from "@/components/shared/page-loading";
import { PageHeader } from "@/components/shared/page-header";
import { customerService } from "@/services/customer";
import { customerPropertyService } from "@/services/customer-property";
import { useCrud } from "@/hooks/use-crud";
import { usePermission } from "@/hooks/use-permission";
import type { CustomerData } from "@/types/customer";
import type { CustomerPropertyData, CustomerPropertyFormData } from "@/types/customer-property";

// ============================================================
// View Customer Page (Read-Only)
// ============================================================

export default function ViewCustomerPage() {
  const params = useParams();
  const router = useRouter();
  const { can } = usePermission();
  const id = params?.id as string;

  const [customer, setCustomer] = useState<CustomerData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    customerService
      .getAll()
      .then((res) => {
        const found = (res.data as CustomerData[]).find((c) => c.id === id);
        if (found) setCustomer(found);
        else setNotFound(true);
      })
      .catch(() => setNotFound(true))
      .finally(() => setIsLoading(false));
  }, [id]);

  // ── properties (read-only) ────────────────────────────────
  const { items: properties, isLoading: isLoadingProperties } =
    useCrud<CustomerPropertyData, CustomerPropertyFormData>({
      service: customerPropertyService,
    });

  const myProperties = useMemo(
    () => properties.filter((p) => p.customer_id === id),
    [properties, id]
  );

  const propertyColumns = useMemo(
    () =>
      getCustomerPropertyColumns({
        onEdit: () => {},
        onDelete: () => {},
        onPublish: undefined,
        canEdit: false,
        readOnly: true,
      }),
    []
  );

  if (isLoading) return <PageLoading fullScreen />;

  if (notFound || !customer) {
    return (
      <div className="flex items-center justify-center h-64 text-destructive">
        ไม่พบข้อมูลลูกค้า
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader title="ข้อมูลลูกค้า" description={`${customer.first_name} ${customer.last_name}`}>
        {can("customers.edit") && (
          <Button onClick={() => router.push(`/customers/${id}`)}>
            แก้ไขข้อมูล
          </Button>
        )}
      </PageHeader>

      {/* Tabs */}
      <ContentTabs
        hashSync
        tabs={[
          {
            value: "general",
            label: "ข้อมูลทั่วไป",
            content: <CustomerDetailView customer={customer} />,
          },
          {
            value: "properties",
            label: "สถานที่",
            content: (
              <DataTable
                columns={propertyColumns}
                data={myProperties}
                loading={isLoadingProperties}
                searchable
              />
            ),
          },
          {
            value: "contracts",
            label: "สัญญาจ้าง",
            content: <CustomerContractsTab customerId={id} />,
          },
        ]}
      />
    </div>
  );
}
