"use client";

import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ContentCard } from "@/components/shared/content-card";
import { DataTable } from "@/components/shared/data-table";
import { PageHeader } from "@/components/shared/page-header";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { getEmployeeColumns } from "@/components/employees/employee-columns";
import { employeeService } from "@/services/employee";
import { useCrud } from "@/hooks/use-crud";
import { usePermission } from "@/hooks/use-permission";
import { ComboboxSelect } from "@/components/shared/combobox-select";
import api from "@/lib/axios";
import type { EmployeeData, EmployeeFormData } from "@/types/employee";
import type { ComboboxOption, PageContentProps } from "@/types/shared";

// ============================================================
// Constants
// ============================================================

const PUBLISH_OPTIONS: ComboboxOption[] = [
  { value: "published", label: "เผยแพร่" },
  { value: "unpublished", label: "ไม่เผยแพร่" },
];

// ============================================================
// Employee Content
// ============================================================

export function EmployeeContent({ title, description }: PageContentProps) {
  const router = useRouter();
  const { can } = usePermission();

  const {
    items: employees,
    isLoading,
    deleteTarget,
    handleDeleteClick,
    clearDeleteTarget,
    handleDeleteConfirm,
    handlePublish,
  } = useCrud<EmployeeData, EmployeeFormData>({ service: employeeService });

  // ── Fetch employee type labels ──

  const [typeLabelMap, setTypeLabelMap] = useState<Record<string, string>>({});

  useEffect(() => {
    api
      .get<{ id: string; value: string; name: string }[]>("/api/employee-types")
      .then((res) => {
        const map: Record<string, string> = {};
        for (const t of res.data) map[t.value] = t.name;
        setTypeLabelMap(map);
      })
      .catch(() => {});
  }, []);

  // ── Filter state ──

  const [filterSearch, setFilterSearch] = useState("");
  const [filterType, setFilterType] = useState("");
  const [filterLocation, setFilterLocation] = useState("");
  const [filterPublish, setFilterPublish] = useState("");

  // ── Derived filter options ──

  const typeOptions = useMemo<ComboboxOption[]>(() => {
    const types = [...new Set(employees.map((e) => e.type).filter(Boolean))];
    return types.map((t) => ({ value: t, label: typeLabelMap[t] ?? t }));
  }, [employees, typeLabelMap]);

  const locationOptions = useMemo<ComboboxOption[]>(() => {
    const locs = [
      ...new Set(
        employees.map((e) => e.work_location).filter(Boolean) as string[]
      ),
    ].sort((a, b) => a.localeCompare(b, "th"));
    return [
      { value: "__none__", label: "ยังไม่สังกัด" },
      ...locs.map((l) => ({ value: l, label: l })),
    ];
  }, [employees]);

  // ── Filtered data ──

  const filteredEmployees = useMemo(() => {
    return employees.filter((e) => {
      // Text search
      if (filterSearch.trim()) {
        const q = filterSearch.trim().toLowerCase();
        const haystack = [
          e.first_name,
          e.last_name,
          e.nickname,
          e.phone_number,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      if (filterType && e.type !== filterType) return false;
      if (filterLocation === "__none__" && e.work_location) return false;
      if (
        filterLocation &&
        filterLocation !== "__none__" &&
        e.work_location !== filterLocation
      )
        return false;
      if (filterPublish === "published" && !e.publish) return false;
      if (filterPublish === "unpublished" && e.publish) return false;
      return true;
    });
  }, [employees, filterSearch, filterType, filterLocation, filterPublish]);

  const hasActiveFilter =
    filterSearch.trim() !== "" ||
    filterType !== "" ||
    filterLocation !== "" ||
    filterPublish !== "";

  // ── Column definitions (memoised) ──

  const columns = useMemo(
    () =>
      getEmployeeColumns({
        onView: (emp) => router.push(`/employees/${emp.id}`),
        onEdit: (emp) => router.push(`/employees/${emp.id}/edit`),
        onDelete: handleDeleteClick,
        onPublish: handlePublish,
        canEdit: can("employees.edit"),
        typeLabelMap,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [typeLabelMap],
  );

  // ── Render ──

  return (
    <div className="space-y-6">
      <PageHeader title={title} description={description}>
        {can("employees.create") && (
          <Button onClick={() => router.push("/employees/create")}>
            เพิ่มข้อมูล
          </Button>
        )}
      </PageHeader>

      {/* ── Advanced Filters ── */}
      <ContentCard>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* ค้นหาพนักงาน */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">
              ค้นหาพนักงาน
            </label>
            <Input
              placeholder="ชื่อ, นามสกุล, ชื่อเล่น, เบอร์โทร..."
              className="h-9"
              value={filterSearch}
              onChange={(e) => setFilterSearch(e.target.value)}
            />
          </div>
          <ComboboxSelect
            label="ประเภทพนักงาน"
            options={typeOptions}
            value={filterType}
            onValueChange={(v) => setFilterType(v ?? "")}
            placeholder="ทุกประเภท"
          />
          <ComboboxSelect
            label="สถานที่ปฏิบัติงาน"
            options={locationOptions}
            value={filterLocation}
            onValueChange={(v) => setFilterLocation(v ?? "")}
            placeholder="ทุกสถานที่"
          />
          <ComboboxSelect
            label="สถานะ"
            options={PUBLISH_OPTIONS}
            value={filterPublish}
            onValueChange={(v) => setFilterPublish(v ?? "")}
            placeholder="ทั้งหมด"
          />
        </div>

        {hasActiveFilter && (
          <div className="flex items-center justify-between">
            <p className="text-xs text-muted-foreground">
              แสดง {filteredEmployees.length} จาก {employees.length} รายการ
            </p>
            <button
              type="button"
              className="text-xs text-muted-foreground hover:text-foreground underline underline-offset-2 transition-colors"
              onClick={() => {
                setFilterSearch("");
                setFilterType("");
                setFilterLocation("");
                setFilterPublish("");
              }}
            >
              ล้างตัวกรอง
            </button>
          </div>
        )}
      </ContentCard>

      <DataTable
        columns={columns}
        data={filteredEmployees}
        loading={isLoading}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && clearDeleteTarget()}
        title="ลบพนักงาน"
        description={`คุณต้องการลบ "${deleteTarget?.first_name} ${deleteTarget?.last_name}" ใช่หรือไม่? การกระทำนี้ไม่สามารถย้อนกลับได้`}
        confirmLabel="ลบ"
        variant="destructive"
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
}
