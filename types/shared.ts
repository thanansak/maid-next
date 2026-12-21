/**
 * Shared TypeScript types สำหรับ components ทั่วไป
 */

/**
 * Props สำหรับ Content component ที่รับ title + description จาก Server Component page
 *
 * @example
 * ```tsx
 * import type { PageContentProps } from "@/types/shared";
 *
 * export function UserContent({ title, description }: PageContentProps) { ... }
 * ```
 */
export interface PageContentProps {
  title: string;
  description: string;
}

/**
 * Option สำหรับ ComboboxSelect / dropdown ทั่วไป
 */
export interface ComboboxOption {
  label: string;
  value: string;
  description?: string;
}

/**
 * สถิติยอดรวม (ใช้ใน dashboard, summary components)
 */
export interface SelectOption {
  value: string;
  label: string;
}

