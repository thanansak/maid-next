"use client";

import { useEffect, useState, useCallback } from "react";
import { FormDialog, FormDialogFooter } from "@/components/shared/form-dialog";
import { FormContainer } from "@/components/form/form-container";
import { FormInput } from "@/components/form/form-input";
import { Input } from "@/components/ui/input";
import { ComboboxSelect } from "@/components/shared/combobox-select";
import { DatePicker } from "@/components/shared/date-picker";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { incomeExpenseCategoryService } from "@/services/income-expense-category";
import { customerService } from "@/services/customer";
import api from "@/lib/axios";
import type { ExpenseData, ExpenseFormData } from "@/types/expense";
import type { IncomeExpenseCategoryData } from "@/types/income-expense-category";
import type { CustomerData } from "@/types/customer";

// ============================================================
// Constants
// ============================================================

const VAT_RATE = 0.07;

/** อัตราหัก ณ ที่จ่าย (ตรงกับ WithholdingTaxPercentageEnum ฝั่ง backend) */
const WHT_RATE_MAP: Record<string, number> = {
  none: 0,
  "1": 0.01,
  "3": 0.03,
  "5": 0.05,
};

/** คำนวณยอดสุทธิ = จำนวนเงิน + VAT − หัก ณ ที่จ่าย */
function calcNetTotal(amt: number, vat: number, wht: number): string {
  return amt > 0 ? (amt + vat - wht).toFixed(2) : "";
}

// ============================================================
// Types
// ============================================================

interface ExpenseFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  expense?: ExpenseData | null;
  onSubmit: (data: ExpenseFormData) => Promise<unknown>;
}

// ============================================================
// Component
// ============================================================

export function ExpenseFormDialog({
  open,
  onOpenChange,
  expense,
  onSubmit,
}: ExpenseFormDialogProps) {
  const isEditing = !!expense;

  // ── Dropdown data ──
  const [categories, setCategories] = useState<{ value: string; label: string }[]>([]);
  const [customers, setCustomers] = useState<{ value: string; label: string }[]>([]);
  const [whtOptions, setWhtOptions] = useState<{ value: string; label: string }[]>([]);

  // ── Form state ──
  const [amount, setAmount] = useState("");
  const [isVat, setIsVat] = useState(false);
  const [vatAmount, setVatAmount] = useState("");
  const [whtType, setWhtType] = useState("none");
  const [withholdingTax, setWithholdingTax] = useState("");
  const [netTotal, setNetTotal] = useState("");
  const [date, setDate] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [customerId, setCustomerId] = useState("");

  // ── Reset form ──
  useEffect(() => {
    if (open) {
      setAmount(expense?.amount?.toString() ?? "");
      setIsVat(expense?.vat_type === "vat_7");
      setVatAmount(expense?.vat_amount?.toString() ?? "");
      setWhtType(expense?.withholding_tax_type ?? "none");
      setWithholdingTax(expense?.withholding_tax_amount?.toString() ?? "");
      setNetTotal(expense?.net_total?.toString() ?? "");
      setDate(expense?.date ?? "");
      setCategoryId(expense?.income_expenses_category_id ?? "");
      setCustomerId(expense?.customer_id ?? "");
    }
  }, [open, expense]);

  // ── Fetch dropdown data (on mount — ready before dialog opens) ──
  useEffect(() => {
    incomeExpenseCategoryService.getAll().then((res) => {
      const data = res.data as IncomeExpenseCategoryData[];
      setCategories(
        data
          .filter((c) => c.type === "expense" && c.publish)
          .map((c) => ({ value: c.id, label: c.title }))
      );
    });
    customerService.getAll().then((res) => {
      const data = res.data as CustomerData[];
      setCustomers(data.map((c) => ({ value: c.id, label: `${c.first_name} ${c.last_name}` })));
    });
    api.get("/api/withholding-tax-types").then((res) => {
      const data = res.data as { value: string; name: string }[];
      setWhtOptions(data.map((d) => ({ value: d.value, label: d.name })));
    });
  }, []);

  // ── Auto-calculate ──
  const recalculate = useCallback(
    (amt: string, vatOn: boolean, wht: string) => {
      const a = parseFloat(amt) || 0;
      const v = vatOn ? a * VAT_RATE : 0;
      const w = parseFloat(wht) || 0;
      setVatAmount(v > 0 ? v.toFixed(2) : "");
      setNetTotal(calcNetTotal(a, v, w));
    },
    []
  );

  const handleAmountChange = (val: string) => {
    setAmount(val);
    recalculate(val, isVat, withholdingTax);
  };

  const handleVatToggle = (checked: boolean) => {
    setIsVat(checked);
    recalculate(amount, checked, withholdingTax);
  };

  const handleVatAmountOverride = (val: string) => {
    setVatAmount(val);
    const a = parseFloat(amount) || 0;
    setNetTotal(calcNetTotal(a, parseFloat(val) || 0, parseFloat(withholdingTax) || 0));
  };

  const handleWhtTypeChange = (val: string | null) => {
    const v = val ?? "none";
    setWhtType(v);
    const a = parseFloat(amount) || 0;
    const w = a * (WHT_RATE_MAP[v] ?? 0);
    setWithholdingTax(w > 0 ? w.toFixed(2) : "");
    const vat = isVat ? a * VAT_RATE : 0;
    setNetTotal(calcNetTotal(a, vat, w));
  };

  const handleWhtAmountOverride = (val: string) => {
    setWithholdingTax(val);
    const a = parseFloat(amount) || 0;
    setNetTotal(calcNetTotal(a, parseFloat(vatAmount) || 0, parseFloat(val) || 0));
  };

  // ── Submit ──
  const handleSubmit = async (formData: FormData) => {
    const data: ExpenseFormData = {
      title: formData.get("title") as string,
      amount: amount,
      date: date,
      note: formData.get("note") as string,
      vat_type: isVat ? "vat_7" : "none",
      vat_amount: vatAmount,
      withholding_tax_type: whtType,
      withholding_tax_amount: withholdingTax,
      net_total: netTotal,
      income_expenses_category_id: categoryId,
      customer_id: customerId,
    };
    await onSubmit(data);
  };

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title={isEditing ? "แก้ไขรายจ่าย" : "เพิ่มรายจ่าย"}
      description={isEditing ? "แก้ไขข้อมูลรายจ่ายที่มีอยู่" : "เพิ่มข้อมูลรายจ่ายใหม่"}
    >
      <FormContainer
        key={expense?.id ?? "new"}
        onSubmit={handleSubmit}
        onSuccess={() => onOpenChange(false)}
        successMessage={isEditing ? "อัปเดตสำเร็จ" : "เพิ่มสำเร็จ"}
      >
        {({ isSubmitting, fieldErrors }) => (
          <>
            <FormInput
              name="title"
              label="ชื่อรายจ่าย"
              placeholder="เช่น ค่าอุปกรณ์ทำความสะอาด"
              defaultValue={expense?.title ?? ""}
              required
              error={fieldErrors.title}
            />

            <div className="grid grid-cols-2 gap-4">
              <DatePicker
                label="วันที่"
                value={date}
                onChange={(v) => setDate(v ?? "")}
                required
              />
              <ComboboxSelect
                label="หมวดหมู่"
                options={categories}
                value={categoryId}
                onValueChange={(v) => setCategoryId(v ?? "")}
                placeholder="— เลือกหมวดหมู่ —"
                required
                error={fieldErrors.income_expenses_category_id}
              />
            </div>

            <ComboboxSelect
              label="ลูกค้า (ถ้ามี)"
              options={customers}
              value={customerId}
              onValueChange={(v) => setCustomerId(v ?? "")}
              placeholder="— เลือกลูกค้า —"
              error={fieldErrors.customer_id}
            />

            {/* ── จำนวนเงิน ── */}
            <div className="space-y-2">
              <Label htmlFor="amount">
                จำนวนเงิน <span className="text-destructive">*</span>
              </Label>
              <Input
                id="amount"
                type="number"
                step="0.01"
                placeholder="0.00"
                value={amount}
                onChange={(e) => handleAmountChange(e.target.value)}
                required
              />
              {fieldErrors.amount && (
                <p className="text-sm text-destructive">{fieldErrors.amount}</p>
              )}
            </div>

            {/* ── VAT Switch ── */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label htmlFor="vat-switch" className="text-sm">
                  คิด VAT 7%
                </Label>
                <Switch
                  id="vat-switch"
                  checked={isVat}
                  onCheckedChange={handleVatToggle}
                />
              </div>
              {isVat && (
                <div className="space-y-1">
                  <Input
                    type="number"
                    step="0.01"
                    placeholder="VAT amount"
                    value={vatAmount}
                    onChange={(e) => handleVatAmountOverride(e.target.value)}
                  />
                  <p className="text-xs text-muted-foreground">
                    = ฿{vatAmount || "0.00"} (แก้ไขได้)
                  </p>
                </div>
              )}
            </div>

            {/* ── หัก ณ ที่จ่าย ── */}
            <ComboboxSelect
              label="หัก ณ ที่จ่าย"
              options={whtOptions}
              value={whtType}
              onValueChange={handleWhtTypeChange}
              placeholder="ไม่มี"
            />

            {/* ── แสดงหัก ณ ที่จ่าย amount ถ้าเลือกอัตรา ── */}
            {whtType !== "none" && (
              <div className="space-y-1">
                <Label>จำนวนหัก ณ ที่จ่าย</Label>
                <Input
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  value={withholdingTax}
                  onChange={(e) => handleWhtAmountOverride(e.target.value)}
                />
                <p className="text-xs text-muted-foreground">
                  = ฿{withholdingTax || "0.00"} (แก้ไขได้)
                </p>
              </div>
            )}

            {/* ── ยอดสุทธิ ── */}
            <div className="space-y-1 rounded-md bg-muted/50 p-3">
              <div className="flex items-center justify-between">
                <Label className="text-sm font-medium">ยอดสุทธิ</Label>
                <span className="text-lg font-semibold text-red-600 dark:text-red-400">
                  ฿{netTotal || "0.00"}
                </span>
              </div>
              <p className="text-xs text-muted-foreground">
                จำนวนเงิน{isVat ? " + VAT 7%" : ""}{whtType !== "none" ? " − หัก ณ ที่จ่าย" : ""}
              </p>
            </div>

            {/* ── หมายเหตุ ── */}
            <div className="space-y-2">
              <Label htmlFor="note">หมายเหตุ</Label>
              <Textarea
                id="note"
                name="note"
                placeholder="หมายเหตุเพิ่มเติม (ถ้ามี)"
                defaultValue={expense?.note ?? ""}
                rows={3}
              />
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
