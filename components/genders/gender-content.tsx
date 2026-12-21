"use client";

import { CrudContent } from "@/components/shared/crud-content";
import { getGenderColumns } from "@/components/genders/gender-columns";
import { GenderFormDialog } from "@/components/genders/gender-form-dialog";
import { genderService } from "@/services/gender";
import type { GenderData, GenderFormData } from "@/types/gender";
import type { PageContentProps } from "@/types/shared";

// ============================================================
// Gender Content (Client Component)
// ============================================================

export function GenderContent({ title, description }: PageContentProps) {
  return (
    <CrudContent<GenderData, GenderFormData>
      title={title}
      description={description}
      service={genderService}
      permissionPrefix="genders"
      getColumns={getGenderColumns}
      renderFormDialog={(props) => (
        <GenderFormDialog
          open={props.open}
          onOpenChange={props.onOpenChange}
          gender={props.editing}
          onSubmit={props.onSubmit}
        />
      )}
      deleteTitle="ลบเพศ"
      getDeleteDescription={(g) => `คุณต้องการลบ "${g.title}" ใช่หรือไม่?`}
    />
  );
}
