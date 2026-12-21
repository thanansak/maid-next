"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { toast } from "sonner";
import { Plus, Wallet } from "lucide-react";
import { parseFieldErrors } from "@/lib/parse-field-errors";
import { Button } from "@/components/ui/button";
import { FormInput } from "@/components/form/form-input";
import { ContentCard } from "@/components/shared/content-card";
import { DatePicker } from "@/components/shared/date-picker";
import { DataTable } from "@/components/shared/data-table";
import {
  FormDialog,
  FormDialogFooter,
} from "@/components/shared/form-dialog";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { getSalaryColumns } from "@/components/employees/salary-columns";
import { employeeSalaryService } from "@/services/employee-salary";
import type {
  EmployeeSalaryData,
  EmployeeSalaryFormData,
} from "@/types/employee-salary";

// ============================================================
// Types
// ============================================================

interface EmployeeSalariesTabProps {
  employeeId: string;
  initialSalaries?: EmployeeSalaryData[];
  /** View-only mode — hides add/edit/delete actions */
  readOnly?: boolean;
}

const emptyForm = (): EmployeeSalaryFormData => ({
  amount: "",
  date: "",
});

// ============================================================
// Component
// ============================================================

export function EmployeeSalariesTab({
  employeeId,
  initialSalaries,
  readOnly = false,
}: EmployeeSalariesTabProps) {
  const [salaries, setSalaries] = useState<EmployeeSalaryData[]>(
    initialSalaries ?? [],
  );
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingSalary, setEditingSalary] =
    useState<EmployeeSalaryData | null>(null);
  const [formData, setFormData] = useState<EmployeeSalaryFormData>(emptyForm());
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<string, string>>>({});
  const [deleteTarget, setDeleteTarget] = useState<EmployeeSalaryData | null>(
    null,
  );

  const reload = useCallback(async () => {
    try {
      const res = await employeeSalaryService.list(employeeId);
      setSalaries(res.data);
    } catch {
      /* silent */
    }
  }, [employeeId]);

  useEffect(() => {
    if (!initialSalaries) reload();
  }, [initialSalaries, reload]);

  // ── Dialog handlers ──

  const openCreate = () => {
    setEditingSalary(null);
    setFormData(emptyForm());
    setErrors({});
    setDialogOpen(true);
  };

  const openEdit = (s: EmployeeSalaryData) => {
    setEditingSalary(s);
    setFormData({
      amount: s.amount,
      date: s.date,
    });
    setErrors({});
    setDialogOpen(true);
  };

  const handleChange = (field: keyof EmployeeSalaryFormData, value: unknown) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrors({});

    try {
      if (editingSalary) {
        await employeeSalaryService.update(
          employeeId,
          editingSalary.id,
          formData,
        );
        toast.success("แก้ไขประวัติเงินเดือนสำเร็จ");
      } else {
        await employeeSalaryService.create(employeeId, formData);
        toast.success("เพิ่มประวัติเงินเดือนสำเร็จ");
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
      await employeeSalaryService.delete(employeeId, deleteTarget.id);
      toast.success("ลบประวัติเงินเดือนสำเร็จ");
      setDeleteTarget(null);
      reload();
    } catch {
      toast.error("เกิดข้อผิดพลาดในการลบ");
    }
  };

  // ── Column definitions (memoised) ──

  const columns = useMemo(
    () => readOnly
      ? getSalaryColumns({ onEdit: openEdit, onDelete: setDeleteTarget }).filter(c => c.id !== "actions")
      : getSalaryColumns({ onEdit: openEdit, onDelete: setDeleteTarget }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [readOnly],
  );

  return (
    <>
      <ContentCard
        title="ประวัติเงินเดือน"
        headerAction={
          !readOnly && (
            <Button type="button" variant="outline" size="sm" onClick={openCreate}>
              <Plus className="h-4 w-4 mr-1" />
              เพิ่มรายการ
            </Button>
          )
        }
      >
        {salaries.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Wallet className="h-10 w-10 mx-auto mb-2 opacity-40" />
            <p>ยังไม่มีประวัติเงินเดือน</p>
          </div>
        ) : (
          <DataTable
            columns={columns}
            data={salaries}
            emptyMessage="ยังไม่มีประวัติเงินเดือน"
            pageSize={5}
          />
        )}
      </ContentCard>

      {/* ── Form Dialog ── */}
      <FormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title={editingSalary ? "แก้ไขเงินเดือน" : "เพิ่มเงินเดือน"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormInput
              name="amount"
              label="จำนวนเงิน (บาท)"
              type="number"
              min={0}
              value={String(formData.amount)}
              onChange={(e) => handleChange("amount", e.target.value)}
              required
              error={errors.amount}
            />
            <DatePicker
              label="วันที่ปรับเงินเดือน"
              value={formData.date}
              onChange={(v) => handleChange("date", v)}
            />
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
        title="ลบประวัติเงินเดือน"
        description="ต้องการลบรายการนี้หรือไม่?"
      />
    </>
  );
}
