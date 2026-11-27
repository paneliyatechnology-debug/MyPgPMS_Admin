import { apiClient } from '@/lib/api-client';
import { PlatformStats, MonthlyRevenuePoint, PgTypeDistribution } from '@/types/dashboard';
import { ApiResponse } from '@/types/auth';

export interface SuperAdminDashboardData {
  stats: PlatformStats;
  revenueTrends: MonthlyRevenuePoint[];
  pgDistribution: PgTypeDistribution;
}

export const dashboardService = {
  async getPlatformOverview(pgId?: string | number): Promise<SuperAdminDashboardData> {
    const query = pgId && pgId !== 'all' ? `?pg_id=${encodeURIComponent(String(pgId))}` : '';
    const res = await apiClient<ApiResponse<SuperAdminDashboardData>>(
      `/dashboard/superadmin${query}`,
      {
        method: 'GET',
        showErrorToast: true,
      }
    );

    if (!res.data) {
      throw new Error('Failed to load platform dashboard data');
    }

    return res.data;
  },
};
