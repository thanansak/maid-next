// ============================================================
// Types — Settings
// ============================================================

/** Website-related settings (ข้อมูลทั่วไป + OG & SEO) */
export interface WebsiteSettings {
  site_title: string | null;
  site_description: string | null;
  og_title: string | null;
  og_description: string | null;
  logo_url: string | null;
  favicon_url: string | null;
  og_image_url: string | null;
}

/** Company info settings (ใช้แสดงบนสลิปเงินเดือน) */
export interface CompanySettings {
  company_name: string | null;
  company_tax_id: string | null;
  company_address: string | null;
  company_phone: string | null;
  company_hotline: string | null;
  company_line: string | null;
}

/** Combined response from GET /api/settings */
export type AllSettings = WebsiteSettings & CompanySettings;

/** Form data for the website settings form */
export type WebsiteSettingsForm = Pick<
  AllSettings,
  "site_title" | "site_description" | "og_title" | "og_description"
>;
