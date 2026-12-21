"use client";

import React, { useState, useEffect, useMemo, useCallback, memo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { ContentCard } from "@/components/shared/content-card";
import { DatePicker } from "@/components/shared/date-picker";
import { PageLoading } from "@/components/shared/page-loading";
import { paySlipService } from "@/services/pay-slip";
import { timeAttendanceService } from "@/services/time-attendance";
import { formatCurrency } from "@/lib/format";
import {
  INCOME_FIELDS,
  DAY_FIELDS,
  ALL_DEDUCTION_FIELDS as DEDUCTION_FIELDS,
  numVal,
  calcTotalIncome,
  calcTotalDeduction,
} from "@/components/pay-slips/payroll-fields";
import { toast } from "sonner";

// ============================================================
// Types
// ============================================================

interface BankAccountOption {
  id: string;
  account_number: string | null;
  bank_id: string | null;
  bank: { id: string; name: string } | null;
}

interface BatchEmployee {
  employee: {
    id: string;
    code: string | null;
    first_name: string;
    last_name: string;
    position: { id: string; title: string } | null;
  };
  bank_accounts: BankAccountOption[];
  salary: { id: string; amount: number } | null;
  property: { id: string; project_name: string } | null;
  existing_slip: Record<string, unknown> | null;
  latest_income: Record<string, unknown> | null;
  latest_deduction: Record<string, unknown> | null;
}

interface BatchRowData {
  employee: BatchEmployee["employee"];
  bank_accounts: BankAccountOption[];
  salary: BatchEmployee["salary"];
  property: BatchEmployee["property"];
  salary_id: string;
  bank_account_id: string;
  bank_id: string;
  property_id: string;
  income: Record<string, string>;
  deduction: Record<string, string>;
  note: string;
  isDirty: boolean;
}

// Field definitions & helpers imported from payroll-fields.ts

// ============================================================
// CellInput — MUST be outside the component to prevent focus loss
// ============================================================

const CellInput = memo(function CellInput({
  value,
  onChange,
  step = "0.01",
}: {
  value: string;
  onChange: (v: string) => void;
  step?: string;
}) {
  return (
    <input
      type="number"
      step={step}
      min="0"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full h-8 px-1.5 text-sm text-right border rounded bg-background focus:ring-1 focus:ring-primary focus:border-primary outline-none transition-colors [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
    />
  );
});

// ============================================================
// BankSelect — dropdown for bank account selection
// ============================================================

const BankSelect = memo(function BankSelect({
  accounts,
  value,
  onChange,
}: {
  accounts: BankAccountOption[];
  value: string;
  onChange: (accountId: string, bankId: string) => void;
}) {
  if (accounts.length === 0) {
    return <span className="text-xs text-muted-foreground">-</span>;
  }

  return (
    <select
      value={value}
      onChange={(e) => {
        const acct = accounts.find((a) => a.id === e.target.value);
        onChange(e.target.value, acct?.bank_id ?? "");
      }}
      className="w-full h-8 px-1.5 text-xs border rounded bg-background focus:ring-1 focus:ring-primary focus:border-primary outline-none cursor-pointer truncate"
    >
      <option value="">-- เลือก --</option>
      {accounts.map((acct) => (
        <option key={acct.id} value={acct.id}>
          {acct.bank?.name ?? "ธนาคาร"} - {acct.account_number ?? "N/A"}
        </option>
      ))}
    </select>
  );
});

// ============================================================
// Component
// ============================================================

export function BatchPayrollContent() {
  const [period, setPeriod] = useState("");
  const [dateOfPaid, setDateOfPaid] = useState("");
  const [rows, setRows] = useState<BatchRowData[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [searchText, setSearchText] = useState("");

  // ── Fetch batch defaults ──
  const fetchDefaults = useCallback(async (p: string) => {
    setIsLoading(true);
    try {
      // ดึงข้อมูล batch defaults + สถิติเข้างานรายเดือนพร้อมกัน
      const [batchRes, statsRes] = await Promise.all([
        paySlipService.getBatchDefaults(p),
        timeAttendanceService.getMonthlyStats(p).catch(() => ({ data: [] })),
      ]);
      const data = batchRes.data as BatchEmployee[];

      // สร้าง map ของสถิติเข้างาน { employee_id -> stats }
      const statsMap = new Map(
        (statsRes.data ?? []).map((s) => [s.employee_id, s]),
      );

      setRows(
        data.map((item) => {
          const stats = statsMap.get(item.employee.id);

          const incomeInit: Record<string, string> = {};
          for (const f of [...DAY_FIELDS, ...INCOME_FIELDS]) {
            const val = (
              item.latest_income as Record<string, unknown> | null
            )?.[f.key];
            incomeInit[f.key] = val?.toString() ?? "0";
          }
          if (!item.latest_income && item.salary) {
            incomeInit.salary = item.salary.amount.toString();
          }

          // ถ้ามีสถิติเข้างาน ให้ override ค่าวันจาก time-attendance
          if (stats) {
            incomeInit.working_days = stats.working_days.toString();
            incomeInit.total_holiday = stats.total_holiday.toString();
            incomeInit.total_sick_day = stats.total_sick_day.toString();
          }

          const deductionInit: Record<string, string> = {};
          for (const f of DEDUCTION_FIELDS) {
            const val = (
              item.latest_deduction as Record<string, unknown> | null
            )?.[f.key];
            deductionInit[f.key] = val?.toString() ?? "0";
          }

          // ถ้ามีค่าประกันสังคมจาก stats ให้ใส่เข้าไปด้วย
          if (stats && stats.sso_deduction > 0) {
            deductionInit.sso_deduction = stats.sso_deduction.toString();
          }

          const firstAccount = item.bank_accounts?.[0];

          return {
            employee: item.employee,
            bank_accounts: item.bank_accounts ?? [],
            salary: item.salary,
            property: item.property,
            salary_id: item.salary?.id ?? "",
            bank_account_id: firstAccount?.id ?? "",
            bank_id: firstAccount?.bank_id ?? "",
            property_id: item.property?.id ?? "",
            income: incomeInit,
            deduction: deductionInit,
            note: "",
            isDirty: false,
          };
        }),
      );
    } catch {
      toast.error("โหลดข้อมูลไม่สำเร็จ");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (period) {
      const p = period.substring(0, 7);
      fetchDefaults(p);
    }
  }, [period, fetchDefaults]);

  // ── Filter ──
  const filteredRows = useMemo(() => {
    if (!searchText.trim()) return rows;
    const q = searchText.toLowerCase();
    return rows.filter(
      (r) =>
        r.employee.first_name.toLowerCase().includes(q) ||
        r.employee.last_name.toLowerCase().includes(q) ||
        r.employee.code?.toLowerCase().includes(q) ||
        r.property?.project_name?.toLowerCase().includes(q),
    );
  }, [rows, searchText]);

  // ── Handlers ──
  const updateIncome = useCallback(
    (empId: string, key: string, val: string) => {
      setRows((prev) =>
        prev.map((r) =>
          r.employee.id === empId
            ? { ...r, income: { ...r.income, [key]: val }, isDirty: true }
            : r,
        ),
      );
    },
    [],
  );

  const updateDeduction = useCallback(
    (empId: string, key: string, val: string) => {
      setRows((prev) =>
        prev.map((r) =>
          r.employee.id === empId
            ? {
                ...r,
                deduction: { ...r.deduction, [key]: val },
                isDirty: true,
              }
            : r,
        ),
      );
    },
    [],
  );

  const updateBankAccount = useCallback(
    (empId: string, accountId: string, bankId: string) => {
      setRows((prev) =>
        prev.map((r) =>
          r.employee.id === empId
            ? {
                ...r,
                bank_account_id: accountId,
                bank_id: bankId,
                isDirty: true,
              }
            : r,
        ),
      );
    },
    [],
  );

  // ── Save all ──
  const handleSaveAll = useCallback(async () => {
    if (!period || !dateOfPaid) {
      toast.error("กรุณาเลือกงวดเดือนและวันที่จ่าย");
      return;
    }

    const dirtyRows = rows.filter((r) => r.isDirty);
    if (dirtyRows.length === 0) {
      toast.info("ไม่มีข้อมูลที่ต้องบันทึก");
      return;
    }

    setIsSaving(true);
    try {
      const payload = {
        period,
        date_of_paid: dateOfPaid,
        rows: dirtyRows.map((r) => ({
          employee_id: r.employee.id,
          bank_account_id: r.bank_account_id || null,
          bank_id: r.bank_id || null,
          salary_id: r.salary_id || null,
          property_id: r.property_id || null,
          loan_deduction: numVal(r.deduction["emergency_advance"]),
          note: r.note || null,
          income: Object.fromEntries(
            [...DAY_FIELDS, ...INCOME_FIELDS].map((f) => [
              f.key,
              numVal(r.income[f.key]),
            ]),
          ),
          deduction: Object.fromEntries(
            DEDUCTION_FIELDS.map((f) => [f.key, numVal(r.deduction[f.key])]),
          ),
        })),
      };

      const res = await paySlipService.batchCreate(payload);
      const result = res.data as { message: string; saved: number };
      toast.success(result.message);

      setRows((prev) => prev.map((r) => ({ ...r, isDirty: false })));
    } catch {
      toast.error("บันทึกไม่สำเร็จ กรุณาลองอีกครั้ง");
    } finally {
      setIsSaving(false);
    }
  }, [period, dateOfPaid, rows]);

  // ── Summary ──
  const summary = useMemo(() => {
    const dirty = rows.filter((r) => r.isDirty).length;
    const totalIncome = rows.reduce(
      (sum, r) => sum + calcTotalIncome(r.income),
      0,
    );
    const totalDeduction = rows.reduce(
      (sum, r) => sum + calcTotalDeduction(r.deduction),
      0,
    );
    const totalLoan = rows.reduce(
      (sum, r) => sum + numVal(r.deduction["emergency_advance"]),
      0,
    );
    const totalNet = totalIncome - totalDeduction;
    return { dirty, totalIncome, totalDeduction, totalLoan, totalNet };
  }, [rows]);

  // ── Save Button Component ──
  const SaveButton = ({ size = "default" as "default" | "lg" }) => (
    <Button
      onClick={handleSaveAll}
      disabled={isSaving || summary.dirty === 0}
      size={size}
      className="whitespace-nowrap"
    >
      {isSaving
        ? "กำลังบันทึก..."
        : summary.dirty > 0
          ? `💾 บันทึกทั้งหมด (${summary.dirty} คน)`
          : "💾 บันทึกทั้งหมด"}
    </Button>
  );

  // ── Render: initial state ──
  if (!period) {
    return (
      <div className="space-y-6 pt-4">
        <ContentCard
          title="Batch Payroll — ทำสลิปแบบตาราง"
          description="เลือกงวดเดือนเพื่อเริ่มกรอกข้อมูลสลิปเงินเดือนทุกพนักงานพร้อมกัน"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-lg">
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
        </ContentCard>
      </div>
    );
  }

  // ── Render: main ──
  return (
    <div className="space-y-4 pt-4 min-w-0">
      {/* Header controls */}
      <ContentCard>
        <div className="flex flex-wrap items-end gap-4">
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
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">
              ค้นหาพนักงาน
            </Label>
            <Input
              placeholder="ชื่อ, รหัส, โครงการ..."
              className="h-9 w-56"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
            />
          </div>
          <div className="ml-auto flex items-center gap-3">
            <Badge variant="outline">{rows.length} คน</Badge>
            {summary.dirty > 0 && (
              <Badge
                variant="secondary"
                className="bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200"
              >
                แก้ไข {summary.dirty} คน
              </Badge>
            )}
          </div>
        </div>
      </ContentCard>

      {isLoading ? (
        <PageLoading />
      ) : (
        <>
          {/* Spreadsheet table */}
          <div className="rounded-xl border bg-card shadow-sm overflow-hidden min-w-0 max-w-full">
            <div
              className="overflow-auto"
              style={{ maxHeight: "calc(100vh - 280px)" }}
            >
              <table className="text-sm border-collapse">
                <thead className="sticky top-0 z-30">
                  <tr className="border-b bg-muted whitespace-nowrap">
                    {/* Frozen: Employee info */}
                    <th
                      style={{ minWidth: 180 }}
                      className="sticky left-0 z-40 bg-muted px-3 py-2.5 text-left font-semibold border-r"
                    >
                      พนักงาน
                    </th>
                    <th
                      style={{ minWidth: 120 }}
                      className="px-2 py-2.5 text-left font-medium text-muted-foreground"
                    >
                      โครงการ
                    </th>
                    <th
                      style={{ minWidth: 150 }}
                      className="px-2 py-2.5 text-left font-medium text-muted-foreground"
                    >
                      ธนาคาร
                    </th>

                    {/* Day fields */}
                    {DAY_FIELDS.map((f) => (
                      <th
                        key={f.key}
                        style={{ minWidth: 70 }}
                        className="px-1 py-2.5 text-center font-medium text-blue-700 dark:text-blue-400"
                        title={f.label}
                      >
                        {f.short}
                      </th>
                    ))}

                    {/* Income fields */}
                    {INCOME_FIELDS.map((f) => (
                      <th
                        key={f.key}
                        style={{ minWidth: 80 }}
                        className="px-1 py-2.5 text-center font-medium text-emerald-700 dark:text-emerald-400"
                        title={f.label}
                      >
                        {f.short}
                      </th>
                    ))}

                    {/* เงินได้สุทธิ */}
                    <th
                      style={{ minWidth: 100 }}
                      className="px-2 py-2.5 text-center font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30"
                    >
                      เงินได้สุทธิ
                    </th>

                    {/* Deduction fields */}
                    {DEDUCTION_FIELDS.map((f) => (
                      <th
                        key={f.key}
                        style={{ minWidth: 80 }}
                        className="px-1 py-2.5 text-center font-medium text-red-700 dark:text-red-400"
                        title={f.label}
                      >
                        {f.short}
                      </th>
                    ))}

                    {/* รวมค่าหัก */}
                    <th
                      style={{ minWidth: 100 }}
                      className="px-2 py-2.5 text-center font-semibold text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-950/30"
                    >
                      รวมค่าหัก
                    </th>

                    {/* หักเงินกู้ (= emergency_advance) */}
                    <th
                      style={{ minWidth: 100 }}
                      className="px-2 py-2.5 text-center font-semibold text-orange-700 dark:text-orange-400 bg-orange-50 dark:bg-orange-950/30"
                    >
                      หักเงินกู้
                    </th>

                    {/* เงินเดือนคงเหลือ */}
                    <th
                      style={{ minWidth: 110 }}
                      className="px-2 py-2.5 text-center font-bold bg-primary/10"
                    >
                      เงินเดือนคงเหลือ
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRows.map((row) => {
                    const totalIncome = calcTotalIncome(row.income);
                    const totalDeduction = calcTotalDeduction(row.deduction);
                    const loanDeduction = numVal(
                      row.deduction["emergency_advance"],
                    );
                    const remaining = totalIncome - totalDeduction;

                    return (
                      <tr
                        key={row.employee.id}
                        className={`border-b transition-colors hover:bg-muted/30 ${
                          row.isDirty
                            ? "bg-amber-50/50 dark:bg-amber-950/10"
                            : ""
                        }`}
                      >
                        {/* Employee name (frozen) */}
                        <td
                          style={{ minWidth: 180 }}
                          className="sticky left-0 z-10 bg-card px-3 py-1.5 border-r"
                        >
                          <div className="flex items-center gap-2">
                            <div className="min-w-0">
                              <p className="font-medium text-sm truncate">
                                {row.employee.first_name}{" "}
                                {row.employee.last_name}
                              </p>
                              <div className="flex items-center gap-1">
                                {row.employee.code && (
                                  <span className="text-xs text-muted-foreground">
                                    {row.employee.code}
                                  </span>
                                )}
                                {row.isDirty && (
                                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-amber-500" />
                                )}
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* Project */}
                        <td
                          className="px-2 py-1.5 text-xs text-muted-foreground truncate"
                          style={{ minWidth: 120 }}
                        >
                          {row.property?.project_name ?? "-"}
                        </td>

                        {/* Bank (dropdown) */}
                        <td className="px-1 py-1">
                          <BankSelect
                            accounts={row.bank_accounts}
                            value={row.bank_account_id}
                            onChange={(accId, bId) =>
                              updateBankAccount(row.employee.id, accId, bId)
                            }
                          />
                        </td>

                        {/* Day fields */}
                        {DAY_FIELDS.map((f) => (
                          <td key={f.key} className="px-0.5 py-1">
                            <CellInput
                              value={row.income[f.key] ?? "0"}
                              onChange={(v) =>
                                updateIncome(row.employee.id, f.key, v)
                              }
                              step="1"
                            />
                          </td>
                        ))}

                        {/* Income fields */}
                        {INCOME_FIELDS.map((f) => (
                          <td key={f.key} className="px-0.5 py-1">
                            <CellInput
                              value={row.income[f.key] ?? "0"}
                              onChange={(v) =>
                                updateIncome(row.employee.id, f.key, v)
                              }
                            />
                          </td>
                        ))}

                        {/* เงินได้สุทธิ */}
                        <td className="px-2 py-1.5 text-right text-sm font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/20">
                          {formatCurrency(totalIncome)}
                        </td>

                        {/* Deduction fields */}
                        {DEDUCTION_FIELDS.map((f) => (
                          <td key={f.key} className="px-0.5 py-1">
                            <CellInput
                              value={row.deduction[f.key] ?? "0"}
                              onChange={(v) =>
                                updateDeduction(row.employee.id, f.key, v)
                              }
                              step={
                                f.key === "total_absence_day" ? "1" : "0.01"
                              }
                            />
                          </td>
                        ))}

                        {/* รวมค่าหัก */}
                        <td className="px-2 py-1.5 text-right text-sm font-semibold text-red-600 dark:text-red-400 bg-red-50/50 dark:bg-red-950/20">
                          {formatCurrency(totalDeduction)}
                        </td>

                        {/* หักเงินกู้ (read-only — comes from emergency_advance) */}
                        <td className="px-2 py-1.5 text-right text-sm font-semibold text-orange-600 dark:text-orange-400 bg-orange-50/50 dark:bg-orange-950/20">
                          {formatCurrency(loanDeduction)}
                        </td>

                        {/* เงินเดือนคงเหลือ */}
                        <td
                          className={`px-2 py-1.5 text-right text-sm font-bold bg-primary/5 ${
                            remaining >= 0
                              ? "text-emerald-700 dark:text-emerald-300"
                              : "text-red-700 dark:text-red-300"
                          }`}
                        >
                          {formatCurrency(remaining)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Sticky save bar */}
          <div className="sticky bottom-4 z-10">
            <div className="rounded-xl border bg-card/95 backdrop-blur-sm shadow-lg p-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-6 text-sm">
                  <div className="flex items-center gap-2">
                    <span className="text-muted-foreground">เงินได้สุทธิ:</span>
                    <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                      {formatCurrency(summary.totalIncome)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-muted-foreground">รวมค่าหัก:</span>
                    <span className="font-semibold text-red-600 dark:text-red-400">
                      {formatCurrency(summary.totalDeduction)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-muted-foreground">หักเงินกู้:</span>
                    <span className="font-semibold text-orange-600 dark:text-orange-400">
                      {formatCurrency(summary.totalLoan)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 border-l pl-6">
                    <span className="text-muted-foreground">
                      เงินเดือนคงเหลือรวม:
                    </span>
                    <span className="text-lg font-bold text-foreground">
                      {formatCurrency(summary.totalNet)}
                    </span>
                  </div>
                </div>
                <SaveButton size="lg" />
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
