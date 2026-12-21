/**
 * Bank types
 */

export interface BankData {
  id: string;
  title_th: string;
  title_en: string;
  sort: number;
  publish: boolean;
  logo_url?: string | null;
}

export interface BankFormData {
  title_th: string;
  title_en: string;
  logo?: string | null;
}
