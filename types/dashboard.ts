// ============================================================
// Types — Dashboard
// ============================================================

export interface StatData {
  current: number;
  previous: number;
  daily: number[];
}

export interface DashboardStats {
  income: StatData;
  expense: StatData;
  profit: StatData;
  employees: StatData;
}

export interface MonthlyChartItem {
  month: string;
  income: number;
  expense: number;
}

export interface ContractStatusItem {
  status: string;
  count: number;
}

export interface IncomeCategoryItem {
  category: string;
  total: number;
}

export interface UpcomingSchedule {
  id: string;
  title: string;
  date: string;
  email: string | string[] | null;
  note: string | null;
}

export interface DashboardData {
  stats: DashboardStats;
  monthly_chart: MonthlyChartItem[];
  contract_by_status: ContractStatusItem[];
  income_by_category: IncomeCategoryItem[];
  upcoming_schedules: UpcomingSchedule[];
}
