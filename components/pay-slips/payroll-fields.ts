// ============================================================
// Shared field definitions & helpers for payroll components
// ============================================================

export interface PayrollField {
  readonly key: string;
  readonly label: string;
  readonly short?: string;
  readonly type?: "int";
}

// ── Day fields ──
export const DAY_FIELDS: readonly PayrollField[] = [
  { key: "working_days", label: "จำนวนวันทำงาน", short: "วัน" },
  { key: "total_job_day", label: "จำนวนวัน Job", short: "Job" },
  { key: "total_holiday", label: "วันหยุดนักขัตฤกษ์", short: "หยุด" },
  { key: "total_sick_day", label: "วันลาป่วย", short: "ป่วย" },
] as const;

// ── Income fields ──
export const INCOME_FIELDS: readonly PayrollField[] = [
  { key: "salary", label: "ค่าแรง", short: "ค่าแรง" },
  { key: "job_benefit", label: "ค่า Job", short: "Job" },
  { key: "ot_benefit", label: "ค่า OT", short: "OT" },
  { key: "travel_fare", label: "ค่าเดินทาง", short: "เดินทาง" },
  { key: "food_fare", label: "ค่าอาหาร", short: "อาหาร" },
  { key: "shift_fee", label: "ค่ากะ", short: "กะ" },
  { key: "position_benefit", label: "ค่าตำแหน่ง", short: "ตำแหน่ง" },
  { key: "phone_fare", label: "ค่าโทรศัพท์", short: "โทร" },
  { key: "other_benefit", label: "ค่าเงินพิเศษ", short: "พิเศษ" },
  { key: "incentive_bonus", label: "เบี้ยขยัน", short: "ขยัน" },
  { key: "holiday_fare", label: "ค่าวันนักขัตฤกษ์", short: "วันหยุด" },
  { key: "sick_leave_benefit", label: "ค่าป่วยมีใบรับรอง", short: "ป่วย" },
] as const;

// ── Deduction fields (main) ──
export const DEDUCTION_MAIN_FIELDS: readonly PayrollField[] = [
  { key: "work_guarantee", label: "เงินประกันการทำงาน", short: "ประกัน" },
  { key: "sso_deduction", label: "ประกันสังคม", short: "สังคม" },
  { key: "advance_day_5", label: "เบิกล่วงหน้าวันที่ 5", short: "เบิก5" },
  { key: "advance_day_10", label: "เบิกล่วงหน้าวันที่ 10", short: "เบิก10" },
  { key: "advance_day_15", label: "เบิกล่วงหน้าวันที่ 15", short: "เบิก15" },
  { key: "advance_day_20", label: "เบิกล่วงหน้าวันที่ 20", short: "เบิก20" },
  { key: "emergency_advance", label: "เบิกฉุกเฉิน", short: "ฉุกเฉิน" },
  { key: "withholding_tax", label: "หัก ณ ที่จ่าย 3%", short: "ภาษี" },
] as const;

// ── Deduction fields (extra) ──
export const DEDUCTION_EXTRA_FIELDS: readonly PayrollField[] = [
  { key: "total_absence_day", label: "วันขาดงาน (วัน)", short: "ขาด", type: "int" },
  { key: "absence_deduction", label: "หักค่าขาดงาน", short: "หักขาด" },
  { key: "card_deduction", label: "ค่าทำบัตร", short: "บัตร" },
  { key: "salary_advance", label: "เบิกเงินเดือนล่วงหน้า", short: "เบิกเดือน" },
  { key: "shirt_cost", label: "ค่าเสื้อ", short: "เสื้อ" },
  { key: "pant_cost", label: "ค่ากางเกง", short: "กางเกง" },
  { key: "shoe_cost", label: "ค่ารองเท้า", short: "รองเท้า" },
] as const;

// ── Combined deduction fields (for batch table) ──
export const ALL_DEDUCTION_FIELDS: readonly PayrollField[] = [
  ...DEDUCTION_MAIN_FIELDS,
  ...DEDUCTION_EXTRA_FIELDS,
];

// ── Helpers ──

/** Parse a string value to number, defaulting to 0 */
export function numVal(v: string | undefined): number {
  return Number.parseFloat(v || "0") || 0;
}

/** Calculate total income from income values map */
export function calcTotalIncome(income: Record<string, string>): number {
  return INCOME_FIELDS.reduce((sum, f) => sum + numVal(income[f.key]), 0);
}

/** Calculate total deduction from deduction values map (excluding day-count fields) */
export function calcTotalDeduction(deduction: Record<string, string>): number {
  return ALL_DEDUCTION_FIELDS
    .filter((f) => f.type !== "int")
    .reduce((sum, f) => sum + numVal(deduction[f.key]), 0);
}
