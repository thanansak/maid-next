"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { toast } from "sonner";
import { Plus, FileText } from "lucide-react";
import { parseFieldErrors } from "@/lib/parse-field-errors";
import { Button } from "@/components/ui/button";
import { FormInput } from "@/components/form/form-input";
import { ComboboxSelect } from "@/components/shared/combobox-select";
import { ContentCard } from "@/components/shared/content-card";
import { DateRangePicker } from "@/components/shared/date-range-picker";
import { DataTable } from "@/components/shared/data-table";
import {
  FormDialog,
  FormDialogFooter,
} from "@/components/shared/form-dialog";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { getContractColumns } from "@/components/employees/contract-columns";
import { employeeContractService } from "@/services/employee-contract";
import type {
  EmployeeContractData,
  EmployeeContractFormData,
} from "@/types/employee-contract";

// ============================================================
// Types
// ============================================================

interface EmployeeContractsTabProps {
  employeeId: string;
  initialContracts?: EmployeeContractData[];
  employeeTypeOptions: { value: string; label: string }[];
  contractStatusOptions: { value: string; label: string }[];
  /** View-only mode — hides add/edit/delete actions */
  readOnly?: boolean;
}

const emptyForm = (): EmployeeContractFormData => ({
  code: "",
  start_date: "",
  end_date: "",
  renewal: 1,
  amount: "",
  type: "permanent",
  status: "active",
  file: null,
});

// ============================================================
// Component
// ============================================================

export function EmployeeContractsTab({
  employeeId,
  initialContracts,
  employeeTypeOptions,
  contractStatusOptions,
  readOnly = false,
}: EmployeeContractsTabProps) {
  const [contracts, setContracts] = useState<EmployeeContractData[]>(
    initialContracts ?? [],
  );
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingContract, setEditingContract] =
    useState<EmployeeContractData | null>(null);
  const [formData, setFormData] = useState<EmployeeContractFormData>(emptyForm());
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<string, string>>>({});
  const [deleteTarget, setDeleteTarget] = useState<EmployeeContractData | null>(
    null,
  );

  const reload = useCallback(async () => {
    try {
      const res = await employeeContractService.list(employeeId);
      setContracts(res.data);
    } catch {
      /* silent */
    }
  }, [employeeId]);

  useEffect(() => {
    if (!initialContracts) reload();
  }, [initialContracts, reload]);

  // ── Dialog handlers ──

  const openCreate = () => {
    setEditingContract(null);
    setFormData(emptyForm());
    setErrors({});
    setDialogOpen(true);
  };

  const openEdit = (c: EmployeeContractData) => {
    setEditingContract(c);
    setFormData({
      code: c.code,
      start_date: c.start_date,
      end_date: c.end_date,
      renewal: c.renewal,
      amount: c.amount,
      type: c.type,
      status: c.status,
      file: null,
    });
    setErrors({});
    setDialogOpen(true);
  };

  const handleChange = (field: keyof EmployeeContractFormData, value: unknown) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrors({});

    try {
      if (editingContract) {
        await employeeContractService.update(
          employeeId,
          editingContract.id,
          formData,
        );
        toast.success("แก้ไขสัญญาจ้างสำเร็จ");
      } else {
        await employeeContractService.create(employeeId, formData);
        toast.success("เพิ่มสัญญาจ้างสำเร็จ");
      }
      setDialogOpen(false);
      reload();
    } catch (err: unknown) {
      setErrors(parseFieldErrors(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await employeeContractService.delete(employeeId, deleteTarget.id);
      toast.success("ลบสัญญาจ้างสำเร็จ");
      setDeleteTarget(null);
      reload();
    } catch {
      toast.error("เกิดข้อผิดพลาดในการลบ");
    }
  };

  // ── Column definitions (memoised) ──

  const columns = useMemo(
    () => readOnly
      ? getContractColumns({ onEdit: openEdit, onDelete: setDeleteTarget }).filter(c => c.id !== "actions")
      : getContractColumns({ onEdit: openEdit, onDelete: setDeleteTarget }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [readOnly],
  );

  return (
    <>
      <ContentCard
        title="สัญญาจ้าง"
        headerAction={
          !readOnly && (
            <Button type="button" variant="outline" size="sm" onClick={openCreate}>
              <Plus className="h-4 w-4 mr-1" />
              เพิ่มสัญญา
            </Button>
          )
        }
      >
        {contracts.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <FileText className="h-10 w-10 mx-auto mb-2 opacity-40" />
            <p>ยังไม่มีสัญญาจ้าง</p>
          </div>
        ) : (
          <DataTable
            columns={columns}
            data={contracts}
            emptyMessage="ยังไม่มีสัญญาจ้าง"
            pageSize={5}
          />
        )}
      </ContentCard>

      {/* ── Form Dialog ── */}
      <FormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title={editingContract ? "แก้ไขสัญญาจ้าง" : "เพิ่มสัญญาจ้าง"}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormInput
              name="code"
              label="รหัสสัญญา"
              placeholder="เช่น CT-001"
              value={formData.code}
              onChange={(e) => handleChange("code", e.target.value)}
              required
              error={errors.code}
              maxLength={10}
            />
            <FormInput
              name="renewal"
              label="รอบสัญญา (ครั้งที่)"
              type="number"
              min={1}
              value={String(formData.renewal)}
              onChange={(e) => handleChange("renewal", Number(e.target.value))}
              required
              error={errors.renewal}
            />
            <div className="sm:col-span-2">
              <DateRangePicker
                label="ระยะเวลาสัญญา"
                valueFrom={formData.start_date}
                valueTo={formData.end_date}
                onChange={(from, to) => {
                  handleChange("start_date", from ?? "");
                  handleChange("end_date", to ?? "");
                }}
                placeholder="เลือกวันเริ่ม - วันสิ้นสุด"
                futureYears={10}
              />
            </div>
            <FormInput
              name="amount"
              label="เงินเดือน (บาท)"
              type="number"
              min={0}
              value={String(formData.amount)}
              onChange={(e) => handleChange("amount", e.target.value)}
              required
              error={errors.amount}
            />
            <ComboboxSelect
              label="ประเภทพนักงาน"
              options={employeeTypeOptions}
              value={formData.type}
              onValueChange={(v) => handleChange("type", v)}
              placeholder="— เลือกประเภท —"
            />
            <ComboboxSelect
              label="สถานะสัญญา"
              options={contractStatusOptions}
              value={formData.status}
              onValueChange={(v) => handleChange("status", v)}
              placeholder="— เลือกสถานะ —"
            />
            <div>
              <label className="block text-sm font-medium mb-1.5">
                ไฟล์สัญญา (PDF / รูปภาพ)
              </label>
              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={(e) =>
                  handleChange("file", e.target.files?.[0] ?? null)
                }
                className="block w-full text-sm text-muted-foreground file:mr-4 file:py-2 file:px-4 file:rounded-md file:border file:border-border file:text-sm file:font-medium file:bg-background file:text-foreground hover:file:bg-muted cursor-pointer"
              />
              {editingContract?.file_url && !formData.file && (
                <p className="mt-1 text-xs text-muted-foreground">
                  มีไฟล์แนบอยู่แล้ว — เลือกไฟล์ใหม่เพื่อเปลี่ยน
                </p>
              )}
            </div>
          </div>

          <FormDialogFooter
            isSubmitting={isSubmitting}
            onCancel={() => setDialogOpen(false)}
          />
        </form>
      </FormDialog>

      {/* ── Delete Confirm ── */}
      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="ลบสัญญาจ้าง"
        description={`ต้องการลบสัญญา "${deleteTarget?.code}" หรือไม่?`}
      />
    </>
  );
}
