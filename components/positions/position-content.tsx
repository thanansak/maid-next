"use client";

import { CrudContent } from "@/components/shared/crud-content";
import { getPositionColumns } from "@/components/positions/position-columns";
import { PositionFormDialog } from "@/components/positions/position-form-dialog";
import { positionService } from "@/services/position";
import type { PositionData, PositionFormData } from "@/types/position";
import type { PageContentProps } from "@/types/shared";

// ============================================================
// Position Content (Client Component)
// ============================================================

export function PositionContent({ title, description }: PageContentProps) {
  return (
    <CrudContent<PositionData, PositionFormData>
      title={title}
      description={description}
      service={positionService}
      permissionPrefix="positions"
      getColumns={getPositionColumns}
      renderFormDialog={(props) => (
        <PositionFormDialog
          open={props.open}
          onOpenChange={props.onOpenChange}
          position={props.editing}
          onSubmit={props.onSubmit}
        />
      )}
      deleteTitle="ลบตำแหน่ง"
      getDeleteDescription={(p) => `คุณต้องการลบ "${p.title}" ใช่หรือไม่?`}
    />
  );
}
