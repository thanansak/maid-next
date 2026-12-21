import { format } from "date-fns";
import { th } from "date-fns/locale";

/**
 * Format a date string to Thai locale ("d MMM yyyy").
 * Returns "-" when the value is empty or invalid.
 */
export function formatThaiDate(dateStr?: string | null): string {
  if (!dateStr) return "-";
  try {
    return format(new Date(dateStr), "d MMM yyyy", { locale: th });
  } catch {
    return dateStr;
  }
}

/**
 * Format a number as a price string with commas and 2 decimal places.
 * Example: 1234 → "1,234.00", 50000.5 → "50,000.50"
 * No currency symbol or text — just the number.
 */
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

/**
 * Build a full Thai address string from an address object.
 * Accepts any address-like object with standard Thai address fields.
 *
 * @example
 * formatThaiAddress({ house_no: "123", road: "สุขุมวิท", province: "กรุงเทพ", zip_code: "10110" })
 * // => "บ้านเลขที่ 123 ถนน สุขุมวิท จ. กรุงเทพ 10110"
 */
export function formatThaiAddress(addr?: Record<string, any> | null): string {
  if (!addr) return "-";

  const parts = [
    addr.house_no  && `บ้านเลขที่ ${addr.house_no}`,
    addr.village,
    addr.building,
    addr.alley     && `ซอย ${addr.alley}`,
    addr.road      && `ถนน ${addr.road}`,
    addr.sub_district && `ต. ${addr.sub_district}`,
    addr.district  && `อ. ${addr.district}`,
    addr.province  && `จ. ${addr.province}`,
    addr.zip_code,
  ].filter(Boolean);

  return parts.length > 0 ? parts.join(" ") : "-";
}
