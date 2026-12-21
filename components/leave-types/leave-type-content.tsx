"use client";

import { CrudContent } from "@/components/shared/crud-content";
import { getLeaveTypeColumns } from "@/components/leave-types/leave-type-columns";
import { LeaveTypeFormDialog } from "@/components/leave-types/leave-type-form-dialog";
import { leaveTypeService } from "@/services/leave-type";
import type { LeaveTypeData, LeaveTypeFormData } from "@/types/leave-type";
import type { PageContentProps } from "@/types/shared";

// ============================================================
// Leave Type Content (Client Component)
// ============================================================

export function LeaveTypeContent({ title, description }: PageContentProps) {
  return (
    <CrudContent<LeaveTypeData, LeaveTypeFormData>
      title={title}
      description={description}
      service={leaveTypeService}
      permissionPrefix="leave_types"
      getColumns={getLeaveTypeColumns}
      renderFormDialog={(props) => (
        <LeaveTypeFormDialog
          open={props.open}
          onOpenChange={props.onOpenChange}
          leaveType={props.editing}
          onSubmit={props.onSubmit}
        />
      )}
      deleteTitle="ลบประเภทการลา"
      getDeleteDescription={(lt) => `คุณต้องการลบ "${lt.title}" ใช่หรือไม่?`}
    />
  );
}
