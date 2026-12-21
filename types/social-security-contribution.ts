// ============================================================
// Types — Social Security Contributions (เงินประกันสังคม)
// ============================================================

/** Row from GET /api/social-security-contributions */
export interface SocialSecurityContributionData {
  id: string;
  salary_start: number;
  salary_end: number;
  type: boolean;             // true = เปอร์เซ็นต์, false = ฟิกค่าเงิน
  percentage: number | null;
  fixed_amount: number | null;
  sort: number;
  publish: boolean;
}

/** Form data for creating/editing */
export interface SocialSecurityContributionFormData {
  id?: string;
  salary_start: string;
  salary_end: string;
  type: string;              // "1" | "0"
  percentage: string;
  fixed_amount: string;
}
