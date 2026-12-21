"use client";

import { CrudContent } from "@/components/shared/crud-content";
import { getPrefixColumns } from "@/components/prefixes/prefix-columns";
import { PrefixFormDialog } from "@/components/prefixes/prefix-form-dialog";
import { prefixService } from "@/services/prefix";
import type { PrefixData, PrefixFormData } from "@/types/prefix";
import type { PageContentProps } from "@/types/shared";

// ============================================================
// Prefix Content (Client Component)
// ============================================================

export function PrefixContent({ title, description }: PageContentProps) {
  return (
    <CrudContent<PrefixData, PrefixFormData>
      title={title}
      description={description}
      service={prefixService}
      permissionPrefix="prefixes"
      getColumns={getPrefixColumns}
      renderFormDialog={(props) => (
        <PrefixFormDialog
          open={props.open}
          onOpenChange={props.onOpenChange}
          prefix={props.editing}
          onSubmit={props.onSubmit}
        />
      )}
      deleteTitle="ลบคำนำหน้าชื่อ"
      getDeleteDescription={(p) => `คุณต้องการลบ "${p.title}" ใช่หรือไม่?`}
    />
  );
}
