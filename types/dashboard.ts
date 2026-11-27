export interface PlatformStats {
  total_pgs: number;
  active_pgs: number;
  pending_pgs: number;
  suspended_pgs: number;
  inactive_pgs?: number;
  total_owners: number;
  total_residents: number;
  total_revenue: number;
  revenue_growth_percentage?: number;
  revenue_trend?: 'up' | 'down' | 'neutral';
  active_subscriptions: number;
  total_rooms: number;
  total_beds: number;
  overall_occupancy_rate: number;
}

export interface MonthlyRevenuePoint {
  month: string;
  revenue: number;
  payouts: number;
}

export interface PgTypeDistribution {
  boys: number;
  girls: number;
  coed: number;
  other?: number;
}
