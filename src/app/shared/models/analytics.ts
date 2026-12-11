export interface AnalyticsSnapshot {
  readonly total: number;
  readonly active: number;
  readonly interviews: number;
  readonly offers: number;
  readonly rejected: number;
  readonly responseRate: number | null;
  readonly monthly: readonly MonthlyPoint[];
}

export interface MonthlyPoint {
  readonly month: string;
  readonly count: number;
}
