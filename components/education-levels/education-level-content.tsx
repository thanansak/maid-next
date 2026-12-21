"use client";

import { CrudContent } from "@/components/shared/crud-content";
import { getEducationLevelColumns } from "@/components/education-levels/education-level-columns";
import { EducationLevelFormDialog } from "@/components/education-levels/education-level-form-dialog";
import { educationLevelService } from "@/services/education-level";
import type { EducationLevelData, EducationLevelFormData } from "@/types/education-level";
import type { PageContentProps } from "@/types/shared";

// ============================================================
// EducationLevel Content (Client Component)
// ============================================================

export function EducationLevelContent({ title, description }: PageContentProps) {
  return (
    <CrudContent<EducationLevelData, EducationLevelFormData>
      title={title}
      description={description}
      service={educationLevelService}
      permissionPrefix="education_levels"
      getColumns={getEducationLevelColumns}
      renderFormDialog={(props) => (
        <EducationLevelFormDialog
          open={props.open}
          onOpenChange={props.onOpenChange}
          educationLevel={props.editing}
          onSubmit={props.onSubmit}
        />
      )}
      deleteTitle="ลบระดับการศึกษา"
      getDeleteDescription={(e) => `คุณต้องการลบ "${e.title}" ใช่หรือไม่?`}
    />
  );
}
