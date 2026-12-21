/**
 * Public Holiday types
 */

export interface PublicHolidayData {
  id: string;
  title: string;
  start_date: string;
  end_date: string;
  year: string;
  amount_per_day: number;
  total: number;
  sort: number;
  publish: boolean;
}

export interface PublicHolidayFormData {
  title: string;
  start_date: string;
  end_date: string;
  year: string;
  amount_per_day: number | string;
  total: number | string;
}
