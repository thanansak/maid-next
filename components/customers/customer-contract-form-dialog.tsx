"use client";

import { useEffect, useRef, useState } from "react";
import { FormDialog, FormDialogFooter } from "@/components/shared/form-dialog";
import { FormContainer } from "@/components/form/form-container";
import { FormInput } from "@/components/form/form-input";
import { DateRangePicker } from "@/components/shared/date-range-picker";
import { ComboboxSelect } from "@/components/shared/combobox-select";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import type { ComboboxOption } from "@/types/shared";
import {
  CONTRACT_STATUS_OPTIONS,
  type CustomerContractData,
  type CustomerContractFormData,
  type CustomerContractStatus,
} from "@/types/customer-contract";

// ============================================================
// Helpers
// ============================================================

function calcWorkingDays(startDateStr: string | null, endDateStr: string | null): number | undefined {
  if (!startDateStr || !endDateStr) return undefined;
  const start = new Date(startDateStr);
  const end   = new Date(endDateStr);
  if (isNaN(start.getTime()) || isNaN(end.getTime()) || end < start) return undefined;

  let count = 0;
  const cur = new Date(start);
  while (cur <= end) {
    const day = cur.getDay();
    if (day !== 0 && day !== 6) count++;
    cur.setDate(cur.getDate() + 1);
  }
  return count;
}

// ============================================================
// Types
// ============================================================

interface CustomerContractFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  contract?: CustomerContractData | null;
  propertyOptions: ComboboxOption[];
  hidePropertySelect?: boolean;
  onSubmit: (data: CustomerContractFormData) => Promise<unknown>;
}

// ============================================================
// Component
// ============================================================

export function CustomerContractFormDialog({
  open,
  onOpenChange,
  contract,
  propertyOptions,
  hidePropertySelect = false,
  onSubmit,
}: CustomerContractFormDialogProps) {
  const isEditing = !!contract;
  const [contractFile, setContractFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [startDate, setStartDate] = useState<string | null>(contract?.start_date ?? null);
  const [endDate,   setEndDate]   = useState<string | null>(contract?.end_date   ?? null);
  const [status,    setStatus]    = useState<CustomerContractStatus>(contract?.status ?? "active");
  const [isReserve, setIsReserve] = useState<boolean>(contract?.is_reserve ?? false);

  const workingDays = calcWorkingDays(startDate, endDate);

  const defaultPropertyId =
    contract?.property_id ?? (propertyOptions.length === 1 ? propertyOptions[0].value : "");
  const [propertyId, setPropertyId] = useState<string>(defaultPropertyId);

  // Sync state when contract changes
  const [prevContract, setPrevContract] = useState<CustomerContractData | null>(null);
  if (contract !== prevContract) {
    setPrevContract(contract ?? null);
    setPropertyId(
      contract?.property_id ?? (propertyOptions.length === 1 ? propertyOptions[0].value : "")
    );
    setStartDate(contract?.start_date ?? null);
    setEndDate(contract?.end_date   ?? null);
    setStatus(contract?.status    ?? "active");
    setIsReserve(contract?.is_reserve ?? false);
  }

  useEffect(() => {
    if (open) {
      setContractFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }, [open, contract]);

  const handleStartDateChange = (val: string | null) => {
    setStartDate(val);
    if (val && endDate && endDate < val) {
      setEndDate(null);
    }
  };

  const toBase64 = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

  const handleSubmit = async (formData: FormData) => {
    const data: CustomerContractFormData = {
      property_id:             propertyId,
      code:                    formData.get("code") as string,
      title:                   formData.get("title") as string,
      start_date:              startDate ?? "",
      end_date:                endDate   ?? "",
      renewal:                 Number(formData.get("renewal")),
      supervisor_count:        formData.get("supervisor_count") ? Number(formData.get("supervisor_count")) : undefined,
      employee_count:          formData.get("employee_count") ? Number(formData.get("employee_count")) : undefined,
      is_reserve:              isReserve,
      service_price_per_month: formData.get("service_price_per_month") ? Number(formData.get("service_price_per_month")) : undefined,
      working_day:             workingDays,
      manager_name:            formData.get("manager_name") as string,
      manager_phone:           formData.get("manager_phone") as string,
      manager_address:         formData.get("manager_address") as string,
      status,
    };
    if (contractFile) {
      data.contract_image = await toBase64(contractFile);
    }
    await onSubmit(data);
  };

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title={isEditing ? "แก้ไขสัญญาจ้าง" : "เพิ่มสัญญาจ้าง"}
      description={isEditing ? "แก้ไขข้อมูลสัญญาจ้างที่มีอยู่" : "เพิ่มสัญญาจ้างใหม่"}
      size="lg"
    >
      <FormContainer
        key={contract?.id ?? "new"}
        onSubmit={handleSubmit}
        onSuccess={() => onOpenChange(false)}
        successMessage={isEditing ? "อัปเดตสำเร็จ" : "เพิ่มสำเร็จ"}
      >
        {({ isSubmitting, fieldErrors }) => (
          <>
            {/* ที่พัก */}
            {!hidePropertySelect && (
              <ComboboxSelect
                label="สถานที่"
                options={propertyOptions}
                value={propertyId}
                onValueChange={setPropertyId}
                placeholder="— เลือกที่พัก —"
                required
                error={fieldErrors.property_id}
              />
            )}

            {/* รหัส + ชื่อโครงการ */}
            <div className="grid grid-cols-2 gap-4">
              <FormInput
                name="code"
                label="รหัสสัญญา"
                placeholder="รหัสสัญญา"
                defaultValue={contract?.code ?? ""}
                required
                maxLength={10}
                error={fieldErrors.code}
              />
              <FormInput
                name="title"
                label="ชื่อโครงการ"
                placeholder="ชื่อโครงการ"
                defaultValue={contract?.title ?? ""}
                error={fieldErrors.title}
              />
            </div>

            {/* วันที่สัญญา */}
            <DateRangePicker
              label="ระยะเวลาสัญญา"
              valueFrom={startDate}
              valueTo={endDate}
              onChange={(from, to) => {
                handleStartDateChange(from);
                setEndDate(to);
              }}
              placeholder="เลือกวันเริ่ม - วันสิ้นสุดสัญญา"
              required
              error={fieldErrors.start_date || fieldErrors.end_date}
              futureYears={10}
            />

            {/* วันทำงาน — คำนวณอัตโนมัติ */}
            <div>
              <label className="block text-sm font-medium mb-1.5">
                วันทำงาน (จ–ศ)
              </label>
              <div className="flex items-center gap-3">
                <div className="flex-1 flex items-center px-3 py-1 h-9 border border-input rounded-4xl bg-input/30 text-sm text-muted-foreground select-none">
                  {workingDays !== undefined
                    ? `${workingDays} วัน`
                    : "—  กรุณาเลือกวันเริ่ม/สิ้นสุด"}
                </div>
                <span className="text-xs text-muted-foreground whitespace-nowrap">
                  คำนวณอัตโนมัติ
                </span>
              </div>
            </div>

            {/* รอบสัญญา + สถานะ */}
            <div className="grid grid-cols-2 gap-4">
              <FormInput
                name="renewal"
                label="รอบสัญญา"
                type="number"
                placeholder="1"
                defaultValue={String(contract?.renewal ?? 1)}
                required
                error={fieldErrors.renewal}
              />
              <ComboboxSelect
                label="สถานะสัญญา"
                options={CONTRACT_STATUS_OPTIONS}
                value={status}
                onValueChange={(v) => setStatus(v as CustomerContractStatus)}
                placeholder="— เลือกสถานะ —"
                required
                error={fieldErrors.status}
              />
            </div>

            {/* is_reserve toggle */}
            <div className="flex items-center gap-3 py-1">
              <Switch
                id="is_reserve"
                checked={isReserve}
                onCheckedChange={setIsReserve}
              />
              <Label htmlFor="is_reserve" className="text-sm cursor-pointer">
                สำรอง (Reserve)
              </Label>
            </div>

            {/* บุคลากร */}
            <div className="grid grid-cols-2 gap-4">
              <FormInput
                name="supervisor_count"
                label="จำนวนหัวหน้า"
                type="number"
                placeholder="0"
                defaultValue={String(contract?.supervisor_count ?? "")}
                error={fieldErrors.supervisor_count}
              />
              <FormInput
                name="employee_count"
                label="จำนวนแม่บ้าน"
                type="number"
                placeholder="0"
                defaultValue={String(contract?.employee_count ?? "")}
                error={fieldErrors.employee_count}
              />
            </div>

            <FormInput
              name="service_price_per_month"
              label="ราคาบริการ/เดือน (บาท)"
              type="number"
              placeholder="0"
              defaultValue={String(contract?.service_price_per_month ?? "")}
              required
              error={fieldErrors.service_price_per_month}
            />

            {/* ผู้จัดการโครงการ */}
            <div className="grid grid-cols-2 gap-4">
              <FormInput
                name="manager_name"
                label="ชื่อผู้จัดการโครงการ"
                placeholder="ชื่อผู้จัดการ"
                defaultValue={contract?.manager_name ?? ""}
                error={fieldErrors.manager_name}
              />
              <FormInput
                name="manager_phone"
                label="เบอร์โทรผู้จัดการ"
                placeholder="0812345678"
                defaultValue={contract?.manager_phone ?? ""}
                error={fieldErrors.manager_phone}
              />
            </div>

            <FormInput
              name="manager_address"
              label="ที่อยู่ผู้จัดการ"
              placeholder="ที่อยู่ผู้จัดการโครงการ"
              defaultValue={contract?.manager_address ?? ""}
              error={fieldErrors.manager_address}
            />

            {/* ไฟล์สัญญา */}
            <div>
              <label className="block text-sm font-medium mb-1.5">
                ไฟล์สัญญา (PDF / รูปภาพ)
              </label>
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={(e) => setContractFile(e.target.files?.[0] ?? null)}
                className="block w-full text-sm text-muted-foreground file:mr-4 file:py-2 file:px-4 file:rounded-md file:border file:border-border file:text-sm file:font-medium file:bg-background file:text-foreground hover:file:bg-muted cursor-pointer"
              />
              {isEditing && contract?.contract_url && !contractFile && (
                <p className="mt-1 text-xs text-muted-foreground">
                  มีไฟล์แนบอยู่แล้ว — เลือกไฟล์ใหม่เพื่อเปลี่ยน
                </p>
              )}
            </div>

            <FormDialogFooter
              isSubmitting={isSubmitting}
              onCancel={() => onOpenChange(false)}
            />
          </>
        )}
      </FormContainer>
    </FormDialog>
  );
}
