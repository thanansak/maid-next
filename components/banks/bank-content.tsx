"use client";

import { CrudContent } from "@/components/shared/crud-content";
import { getBankColumns } from "@/components/banks/bank-columns";
import { BankFormDialog } from "@/components/banks/bank-form-dialog";
import { bankService } from "@/services/bank";
import type { BankData, BankFormData } from "@/types/bank";
import type { PageContentProps } from "@/types/shared";

// ============================================================
// Bank Content (Client Component)
// ============================================================

export function BankContent({ title, description }: PageContentProps) {
  return (
    <CrudContent<BankData, BankFormData>
      title={title}
      description={description}
      service={bankService}
      permissionPrefix="banks"
      getColumns={getBankColumns}
      renderFormDialog={(props) => (
        <BankFormDialog
          open={props.open}
          onOpenChange={props.onOpenChange}
          bank={props.editing}
          onSubmit={props.onSubmit}
        />
      )}
      deleteTitle="ลบธนาคาร"
      getDeleteDescription={(b) => `คุณต้องการลบ "${b.title_th}" ใช่หรือไม่?`}
    />
  );
}
