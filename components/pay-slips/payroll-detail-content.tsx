"use client";

import { useEffect, useState, useMemo, useCallback, memo } from "react";
import { useParams, useRouter } from "next/navigation";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ContentCard } from "@/components/shared/content-card";
import { ContentTabs } from "@/components/shared/content-tabs";
import { DataTable } from "@/components/shared/data-table";
import { DatePicker } from "@/components/shared/date-picker";
import { ComboboxSelect } from "@/components/shared/combobox-select";
import { PageHeader } from "@/components/shared/page-header";
import { PageLoading } from "@/components/shared/page-loading";
import { DetailField } from "@/components/shared/detail-field";
import { Coins } from "lucide-react";
import { paySlipService } from "@/services/pay-slip";
import { incomePaymentService } from "@/services/income-payment";
import { deductionPaymentService } from "@/services/deduction-payment";
import { formatCurrency } from "@/lib/format";
import {
  DAY_FIELDS,
  INCOME_FIELDS,
  DEDUCTION_MAIN_FIELDS,
  DEDUCTION_EXTRA_FIELDS,
  numVal,
} from "@/components/pay-slips/payroll-fields";
import { toast } from "sonner";
import type {
  PaySlipDefaults,
  PaySlipData,
  BankAccountOption,
} from "@/types/pay-slip";
import type { ColumnDef } from "@tanstack/react-table";

// ============================================================
// Helpers
// ============================================================

const thDateFmt = new Intl.DateTimeFormat("th-TH", {
  day: "numeric",
  month: "short",
  year: "numeric",
  calendar: "gregory",
});

// ============================================================
// NumField — top-level memo to prevent focus loss on re-render
// ============================================================

const NumField = memo(function NumField({
  field,
  label,
  values,
  onChange,
  step = "0.01",
}: {
  field: string;
  label: string;
  values: Record<string, string>;
  onChange: (key: string, val: string) => void;
  step?: string;
}) {
  return (
    <div className="space-y-1">
      <Label className="text-xs text-muted-foreground">{label}</Label>
      <Input
        type="number"
        step={step}
        min="0"
        value={values[field] ?? "0"}
        onChange={(e) => onChange(field, e.target.value)}
        className="h-9"
      />
    </div>
  );
});

// ============================================================
// History columns
// ============================================================

function getHistoryColumns(
  onPreviewPdf: (item: PaySlipData) => void,
  onEdit: (item: PaySlipData) => void,
  editingSlipId: string | null,
): ColumnDef<PaySlipData>[] {
  return [
    {
      accessorKey: "period",
      header: "งวด",
      cell: ({ row }) => {
        const d = new Date(row.getValue("period") as string);
        const isEditing = row.original.id === editingSlipId;
        return (
          <span className={isEditing ? "font-semibold text-primary" : ""}>
            {isNaN(d.getTime()) ? "-" : thDateFmt.format(d)}
            {isEditing && (
              <Badge variant="secondary" className="ml-2 text-[10px] px-1.5 py-0">
                กำลังแก้ไข
              </Badge>
            )}
          </span>
        );
      },
    },
    {
      accessorKey: "income_payment",
      header: "ค่าจ่าย",
      cell: ({ row }) => (
        <span className="text-emerald-600 dark:text-emerald-400">
          {formatCurrency(row.getValue("income_payment"))}
        </span>
      ),
    },
    {
      accessorKey: "deduction_payment",
      header: "ค่าหัก",
      cell: ({ row }) => (
        <span className="text-red-600 dark:text-red-400">
          {formatCurrency(row.getValue("deduction_payment"))}
        </span>
      ),
    },
    {
      accessorKey: "total_salary",
      header: "เงินเดือนสุทธิ",
      cell: ({ row }) => (
        <span className="font-bold">
          {formatCurrency(row.getValue("total_salary"))}
        </span>
      ),
    },
    {
      id: "actions",
      header: "",
      meta: { width: "10%" },
      cell: ({ row }) => (
        <div className="flex items-center justify-center gap-1">
          <button
            type="button"
            title="แก้ไข"
            className="inline-flex items-center justify-center rounded-md h-8 w-8 text-muted-foreground hover:text-primary hover:bg-accent transition-colors"
            onClick={() => onEdit(row.original)}
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/></svg>
          </button>
          <button
            type="button"
            title="ดูสลิป PDF"
            className="inline-flex items-center justify-center rounded-md h-8 w-8 text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
            onClick={() => onPreviewPdf(row.original)}
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
          </button>
        </div>
      ),
    },
  ];
}

// ============================================================
// Main Component
// ============================================================

export function PayrollDetailContent() {
  const params = useParams();
  const router = useRouter();
  const employeeId = params?.id as string;

  // ── Loading state ──
  const [defaults, setDefaults] = useState<PaySlipDefaults | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [editingSlipId, setEditingSlipId] = useState<string | null>(null);

  // ── Pay slip header fields ──
  const [bankAccountId, setBankAccountId] = useState("");
  const [bankId, setBankId] = useState("");
  const [salaryId, setSalaryId] = useState("");
  const [propertyId, setPropertyId] = useState("");
  const [dateOfPaid, setDateOfPaid] = useState("");
  const [period, setPeriod] = useState("");
  const [loanDeduction, setLoanDeduction] = useState("0");
  const [note, setNote] = useState("");

  // ── Income fields ──
  const [incomeValues, setIncomeValues] = useState<Record<string, string>>({});

  // ── Deduction fields ──
  const [deductionValues, setDeductionValues] = useState<
    Record<string, string>
  >({});

  // ── Load defaults ──
  useEffect(() => {
    if (!employeeId) return;

    paySlipService
      .getDefaults(employeeId)
      .then((res) => {
        const d = res.data;
        setDefaults(d);

        // Pre-fill bank account
        if (d.bank_accounts?.length > 0) {
          const first = d.bank_accounts[0];
          setBankAccountId(first.id);
          setBankId(first.bank_id ?? "");
        }

        // Pre-fill salary
        if (d.latest_salary) {
          setSalaryId(d.latest_salary.id);
        }

        // Pre-fill property
        if (d.work_property) {
          setPropertyId(d.work_property.id);
        }

        // Pre-fill income fields from latest_income_payment
        const incomeInit: Record<string, string> = {};
        for (const f of [...DAY_FIELDS, ...INCOME_FIELDS]) {
          const val = d.latest_income_payment?.[f.key];
          incomeInit[f.key] = val?.toString() ?? "0";
        }
        // Override salary with latest salary amount if no previous income
        if (!d.latest_income_payment && d.latest_salary) {
          incomeInit.salary = d.latest_salary.amount.toString();
        }
        setIncomeValues(incomeInit);

        // Pre-fill deduction fields from latest_deduction_payment
        const deductionInit: Record<string, string> = {};
        for (const f of [...DEDUCTION_MAIN_FIELDS, ...DEDUCTION_EXTRA_FIELDS]) {
          const val = d.latest_deduction_payment?.[f.key];
          deductionInit[f.key] = val?.toString() ?? "0";
        }
        setDeductionValues(deductionInit);
      })
      .catch(() => {
        toast.error("ไม่พบข้อมูลพนักงาน");
        router.push("/pay-slips");
      })
      .finally(() => setIsLoading(false));
  }, [employeeId, router]);

  // ── Calculations ──
  const totalIncome = useMemo(() => {
    return INCOME_FIELDS.reduce(
      (sum, f) => sum + numVal(incomeValues[f.key]),
      0,
    );
  }, [incomeValues]);

  const totalDeduction = useMemo(() => {
    return [...DEDUCTION_MAIN_FIELDS, ...DEDUCTION_EXTRA_FIELDS]
      .filter((f) => !("type" in f && f.type === "int"))
      .reduce((sum, f) => sum + numVal(deductionValues[f.key]), 0);
  }, [deductionValues]);

  const totalSalary = useMemo(() => {
    return totalIncome - totalDeduction - numVal(loanDeduction);
  }, [totalIncome, totalDeduction, loanDeduction]);

  // ── Handlers ──
  const handleIncomeChange = useCallback((key: string, val: string) => {
    setIncomeValues((prev) => ({ ...prev, [key]: val }));
  }, []);

  const handleDeductionChange = useCallback((key: string, val: string) => {
    setDeductionValues((prev) => ({ ...prev, [key]: val }));
  }, []);

  const handleBankAccountChange = useCallback(
    (baId: string | null) => {
      setBankAccountId(baId ?? "");
      const ba = defaults?.bank_accounts?.find(
        (b: BankAccountOption) => b.id === baId,
      );
      if (ba?.bank_id) setBankId(ba.bank_id);
    },
    [defaults],
  );

  // ── Reset form to create mode ──
  const resetForm = useCallback(() => {
    setEditingSlipId(null);
    setPeriod("");
    setDateOfPaid("");
    setLoanDeduction("0");
    setNote("");

    // Reset income values to latest or zero
    const incomeInit: Record<string, string> = {};
    for (const f of [...DAY_FIELDS, ...INCOME_FIELDS]) {
      const val = defaults?.latest_income_payment?.[f.key];
      incomeInit[f.key] = val?.toString() ?? "0";
    }
    if (!defaults?.latest_income_payment && defaults?.latest_salary) {
      incomeInit.salary = defaults.latest_salary.amount.toString();
    }
    setIncomeValues(incomeInit);

    // Reset deduction values to latest or zero
    const deductionInit: Record<string, string> = {};
    for (const f of [...DEDUCTION_MAIN_FIELDS, ...DEDUCTION_EXTRA_FIELDS]) {
      const val = defaults?.latest_deduction_payment?.[f.key];
      deductionInit[f.key] = val?.toString() ?? "0";
    }
    setDeductionValues(deductionInit);
  }, [defaults]);

  // ── Load slip for editing ──
  const handleEdit = useCallback(
    async (slip: PaySlipData) => {
      setEditingSlipId(slip.id);

      // Load header fields from the slip
      setPeriod(slip.period?.split("T")[0] ?? "");
      setDateOfPaid(slip.date_of_paid?.split("T")[0] ?? "");
      setLoanDeduction(slip.loan_deduction?.toString() ?? "0");
      setNote(slip.note ?? "");
      setBankAccountId(slip.bank_account_id ?? "");
      setBankId(slip.bank_id ?? "");
      setSalaryId(slip.salary_id ?? "");
      setPropertyId(slip.property_id ?? "");

      // Load full slip detail from API to get income/deduction breakdown
      try {
        const res = await paySlipService.getById(slip.id);
        const slipDetail = res.data;

        // Load income values from income_detail if available
        if (slipDetail.income_detail) {
          const incomeInit: Record<string, string> = {};
          for (const f of [...DAY_FIELDS, ...INCOME_FIELDS]) {
            const val = (slipDetail.income_detail as Record<string, unknown>)[f.key];
            incomeInit[f.key] = val?.toString() ?? "0";
          }
          setIncomeValues(incomeInit);
        }

        // Load deduction values from deduction_detail if available
        if (slipDetail.deduction_detail) {
          const dedInit: Record<string, string> = {};
          for (const f of [...DEDUCTION_MAIN_FIELDS, ...DEDUCTION_EXTRA_FIELDS]) {
            const val = (slipDetail.deduction_detail as Record<string, unknown>)[f.key];
            dedInit[f.key] = val?.toString() ?? "0";
          }
          setDeductionValues(dedInit);
        }
      } catch {
        // If detail fetch fails, use the summary numbers from history
        toast.info("โหลดรายละเอียดค่าจ่าย/ค่าหักไม่สำเร็จ กรุณากรอกข้อมูลใหม่");
      }

      toast.info("โหลดข้อมูลสลิปเรียบร้อย — พร้อมแก้ไข");
    },
    [],
  );

  // ── Save all ──
  const handleSave = useCallback(async () => {
    if (!employeeId || !period || !dateOfPaid) {
      toast.error("กรุณากรอกงวดเดือนและวันที่จ่าย");
      return;
    }

    setIsSaving(true);
    try {
      // 1. Save income payment
      const incomeData = {
        ...Object.fromEntries(
          [...DAY_FIELDS, ...INCOME_FIELDS].map((f) => [
            f.key,
            incomeValues[f.key] || "0",
          ]),
        ),
        total_income: totalIncome,
        employee_id: employeeId,
      };
      await incomePaymentService.create(incomeData as never);

      // 2. Save deduction payment
      const deductionData = {
        ...Object.fromEntries(
          [...DEDUCTION_MAIN_FIELDS, ...DEDUCTION_EXTRA_FIELDS].map((f) => [
            f.key,
            deductionValues[f.key] || "0",
          ]),
        ),
        total_cloth:
          numVal(deductionValues.shirt_cost) +
          numVal(deductionValues.pant_cost) +
          numVal(deductionValues.shoe_cost),
        total_deduction: totalDeduction,
        employee_id: employeeId,
      };
      await deductionPaymentService.create(deductionData as never);

      // 3. Save pay slip (send id when editing existing)
      const paySlipPayload: Record<string, unknown> = {
        loan_deduction: loanDeduction || "0",
        total_net_income: totalIncome,
        income_payment: totalIncome,
        deduction_payment: totalDeduction,
        total_salary: totalSalary,
        date_of_paid: dateOfPaid,
        period: period,
        note: note,
        employee_id: employeeId,
        bank_id: bankId,
        salary_id: salaryId,
        bank_account_id: bankAccountId,
        property_id: propertyId,
      };
      if (editingSlipId) {
        paySlipPayload.id = editingSlipId;
      }
      await paySlipService.create(paySlipPayload as never);

      toast.success(
        editingSlipId
          ? "อัพเดทสลิปเงินเดือนสำเร็จ"
          : "บันทึกสลิปเงินเดือนสำเร็จ",
      );

      // Reset form back to create mode
      resetForm();
    } catch {
      toast.error("บันทึกไม่สำเร็จ กรุณาลองอีกครั้ง");
    } finally {
      setIsSaving(false);
    }

    // Refresh defaults (separate from save to prevent false error)
    try {
      const res = await paySlipService.getDefaults(employeeId);
      setDefaults(res.data);
    } catch {
      // Silently fail — data was already saved
    }
  }, [
    employeeId,
    period,
    dateOfPaid,
    incomeValues,
    deductionValues,
    totalIncome,
    totalDeduction,
    totalSalary,
    loanDeduction,
    note,
    bankId,
    salaryId,
    bankAccountId,
    propertyId,
    editingSlipId,
    resetForm,
  ]);

  // ── PDF preview (open in new tab) ──
  const handlePreviewPdf = useCallback(
    async (item: PaySlipData) => {
      try {
        const response = await paySlipService.downloadPdf(item.id);
        const blob = new Blob([response.data as BlobPart], {
          type: "application/pdf",
        });
        const url = globalThis.URL.createObjectURL(blob);
        window.open(url, "_blank");
        toast.success("เปิดสลิป PDF สำเร็จ");
      } catch {
        toast.error("เปิดสลิป PDF ไม่สำเร็จ");
      }
    },
    [],
  );

  // ── Loading ──
  if (isLoading || !defaults) return <PageLoading />;

  const emp = defaults.employee;
  const fullName = `${emp.first_name} ${emp.last_name}`;

  // ── Bank account options ──
  const bankAccountOptions = defaults.bank_accounts.map(
    (ba: BankAccountOption) => ({
      value: ba.id,
      label: `${ba.account_number} (${ba.bank?.name ?? ""})`,
    }),
  );

  // History columns
  const historyColumns = getHistoryColumns(handlePreviewPdf, handleEdit, editingSlipId);

  // NumField is now a top-level memo component (above) to prevent focus loss

  return (
    <div className="space-y-6">
      {/* ── Header ── */}
      <PageHeader
        title={`สลิปเงินเดือน — ${fullName}`}
        description={
          [emp.code && `รหัส: ${emp.code}`, emp.position?.title]
            .filter(Boolean)
            .join(" | ") || "สร้างสลิปเงินเดือนใหม่"
        }
      >
        <Button variant="outline" onClick={() => router.push("/pay-slips")}>
          ← กลับ
        </Button>
      </PageHeader>

      {/* ── Employee info + pay slip header ── */}
      <ContentCard title="ข้อมูลพื้นฐาน" description="ข้อมูลพนักงานและงวดเงินเดือน">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 lg:gap-8 items-start">
          
          {/* Left panel: Employee Profile & Ref Data */}
          <div className="md:col-span-5 lg:col-span-4 flex flex-col gap-4 bg-muted/30 p-5 rounded-2xl border border-border/50 shadow-sm">
            <div className="flex gap-4 items-center">
              <Avatar className="h-14 w-14 ring-4 ring-background shadow-sm">
                <AvatarImage src={emp.avatar_url ?? undefined} alt={fullName} />
                <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                  {emp.first_name.charAt(0)}{emp.last_name.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className="font-semibold text-base truncate">{fullName}</p>
                <div className="flex items-center gap-2 mt-0.5 text-xs text-muted-foreground">
                  {emp.code && <Badge variant="secondary" className="px-1.5 py-0 font-normal leading-4">{emp.code}</Badge>}
                  {emp.position && <span className="truncate">{emp.position.title}</span>}
                </div>
              </div>
            </div>
            
            <div className="h-px bg-border/80 my-1 w-full" />
            
            <div className="space-y-4">
              {defaults.work_property && (
                <DetailField label="โครงการ / สถานที่ปฏิบัติงาน">
                  <div className="flex flex-wrap items-center gap-1.5 font-medium text-sm text-foreground mt-0.5">
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-muted-foreground"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
                    {defaults.work_property.project_name}
                  </div>
                </DetailField>
              )}
              
              <DetailField label="เงินเดือนฐาน (สำหรับคำนวณ)">
                 <div className="flex items-center gap-2 font-medium text-primary mt-0.5">
                    <Coins className="h-4 w-4" />
                    <span className="text-base font-bold tracking-tight">
                       {defaults.latest_salary ? `฿${defaults.latest_salary.amount.toLocaleString()}` : "ไม่มีข้อมูล"}
                    </span>
                 </div>
              </DetailField>
            </div>
          </div>

          {/* Right panel: Configurable form details */}
          <div className="md:col-span-7 lg:col-span-8 flex flex-col gap-5 md:pt-1">
             <div className="mb-1">
                <h3 className="text-sm font-semibold text-foreground mb-1">รายละเอียดการจ่ายเงิน</h3>
                <p className="text-sm text-muted-foreground">กำหนดบัญชีรับเงินและช่วงเวลาของงวดนี้</p>
             </div>
             
             <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="sm:col-span-2">
                  <ComboboxSelect
                    label="บัญชีธนาคาร (รับเงิน)"
                    options={bankAccountOptions}
                    value={bankAccountId}
                    onValueChange={handleBankAccountChange}
                    placeholder="— เลือกบัญชี —"
                  />
                </div>
                <DatePicker
                  label="งวดเดือน"
                  value={period}
                  onChange={(v) => setPeriod(v ?? "")}
                  required
                />
                <DatePicker
                  label="วันที่จ่ายเงินเดือน"
                  value={dateOfPaid}
                  onChange={(v) => setDateOfPaid(v ?? "")}
                  required
                />
             </div>
          </div>

        </div>
      </ContentCard>

      {/* ── Income / Deduction / History Tabs ── */}
      <ContentCard>
        <ContentTabs
          hashSync
          tabs={[
            {
              value: "income",
              label: "ค่าจ่าย",
              content: (
                <div className="space-y-4 pt-2">
                  {/* Day fields */}
                  <div>
                    <Label className="text-sm font-medium mb-2 block">
                      จำนวนวัน
                    </Label>
                    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                      {DAY_FIELDS.map((f) => (
                        <NumField
                          key={f.key}
                          field={f.key}
                          label={f.label}
                          values={incomeValues}
                          onChange={handleIncomeChange}
                          step="1"
                        />
                      ))}
                    </div>
                  </div>

                  {/* Income fields */}
                  <div>
                    <Label className="text-sm font-medium mb-2 block">
                      รายได้
                    </Label>
                    <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
                      {INCOME_FIELDS.map((f) => (
                        <NumField
                          key={f.key}
                          field={f.key}
                          label={f.label}
                          values={incomeValues}
                          onChange={handleIncomeChange}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Total */}
                  <div className="rounded-lg bg-emerald-50 dark:bg-emerald-950/30 p-4">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">รวมค่าจ่าย</span>
                      <span className="text-xl font-bold text-emerald-600 dark:text-emerald-400">
                        ฿
                        {totalIncome.toLocaleString("en-US", {
                          minimumFractionDigits: 2,
                        })}
                      </span>
                    </div>
                  </div>
                </div>
              ),
            },
            {
              value: "deduction",
              label: "ค่าหัก",
              content: (
                <div className="space-y-4 pt-2">
                  {/* Main deduction fields */}
                  <div>
                    <Label className="text-sm font-medium mb-2 block">
                      ค่าหักหลัก
                    </Label>
                    <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
                      {DEDUCTION_MAIN_FIELDS.map((f) => (
                        <NumField
                          key={f.key}
                          field={f.key}
                          label={f.label}
                          values={deductionValues}
                          onChange={handleDeductionChange}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Extra fields (collapsible) */}
                  <details className="rounded-lg border p-4">
                    <summary className="cursor-pointer text-sm font-medium text-muted-foreground">
                      ค่าหักเพิ่มเติม (ค่าเสื้อผ้า, ขาดงาน ฯลฯ)
                    </summary>
                    <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
                      {DEDUCTION_EXTRA_FIELDS.map((f) => (
                        <NumField
                          key={f.key}
                          field={f.key}
                          label={f.label}
                          values={deductionValues}
                          onChange={handleDeductionChange}
                          step={"type" in f && f.type === "int" ? "1" : "0.01"}
                        />
                      ))}
                    </div>
                  </details>

                  {/* Total */}
                  <div className="rounded-lg bg-red-50 dark:bg-red-950/30 p-4">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">รวมค่าหัก</span>
                      <span className="text-xl font-bold text-red-600 dark:text-red-400">
                        ฿
                        {totalDeduction.toLocaleString("en-US", {
                          minimumFractionDigits: 2,
                        })}
                      </span>
                    </div>
                  </div>
                </div>
              ),
            },
            {
              value: "history",
              label: `ประวัติ (${defaults.existing_pay_slips.length})`,
              content: (
                <div className="pt-2">
                  <DataTable
                    columns={historyColumns}
                    data={defaults.existing_pay_slips}
                  />
                </div>
              ),
            },
          ]}
        />
      </ContentCard>

      {/* ── Summary + Save Bar ── */}
      <div className="sticky bottom-4 z-10">
        <div className="rounded-xl border bg-card/95 backdrop-blur-sm shadow-lg p-4">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            {/* Summary */}
            <div className="flex flex-wrap items-center gap-6 text-sm">
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground">รวมค่าจ่าย:</span>
                <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                  ฿
                  {totalIncome.toLocaleString("en-US", {
                    minimumFractionDigits: 2,
                  })}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground">รวมค่าหัก:</span>
                <span className="font-semibold text-red-600 dark:text-red-400">
                  ฿
                  {totalDeduction.toLocaleString("en-US", {
                    minimumFractionDigits: 2,
                  })}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground">เงินกู้:</span>
                <Input
                  type="number"
                  step="0.01"
                  min="0"
                  value={loanDeduction}
                  onChange={(e) => setLoanDeduction(e.target.value)}
                  className="h-8 w-28"
                />
              </div>
              <div className="flex items-center gap-2 border-l pl-6">
                <span className="text-muted-foreground">เงินเดือนสุทธิ:</span>
                <span
                  className={`text-lg font-bold ${totalSalary >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400"}`}
                >
                  ฿
                  {totalSalary.toLocaleString("en-US", {
                    minimumFractionDigits: 2,
                  })}
                </span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2 shrink-0">
              <div className="hidden md:block">
                <Input
                  placeholder="หมายเหตุ..."
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  className="w-48"
                />
              </div>
              {editingSlipId && (
                <Button
                  variant="outline"
                  onClick={resetForm}
                  disabled={isSaving}
                >
                  ยกเลิกการแก้ไข
                </Button>
              )}
              <Button onClick={handleSave} disabled={isSaving} size="lg">
                {isSaving
                  ? "กำลังบันทึก..."
                  : editingSlipId
                    ? "อัพเดทสลิป"
                    : "บันทึกสลิป"}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
