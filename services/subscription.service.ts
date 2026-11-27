import { apiClient } from '@/lib/api-client';
import {
  SubscriptionPlan,
  SubscriptionStats,
  SubscriptionFilterParams,
} from '@/types/subscription';
import { ApiResponse } from '@/types/auth';

export const subscriptionService = {
  async getPlans(params: SubscriptionFilterParams = {}): Promise<{
    plans: SubscriptionPlan[];
    pagination: { total: number; page: number; limit: number; total_pages: number };
  }> {
    const queryParams = new URLSearchParams();
    if (params.page) queryParams.set('page', String(params.page));
    if (params.limit) queryParams.set('limit', String(params.limit));
    if (params.search) queryParams.set('search', params.search);
    if (params.status) queryParams.set('status', params.status);
    if (params.plan_type) queryParams.set('plan_type', params.plan_type);
    if (params.pg_id) queryParams.set('pg_id', String(params.pg_id));

    const res = await apiClient<
      ApiResponse<{ subscriptions?: SubscriptionPlan[]; plans?: SubscriptionPlan[] } | SubscriptionPlan[]>
    >(`/subscriptions?${queryParams.toString()}`, { showErrorToast: true });

    let list: SubscriptionPlan[] = [];
    if (Array.isArray(res.data)) {
      list = res.data;
    } else if (res.data && typeof res.data === 'object') {
      list = res.data.subscriptions || res.data.plans || [];
    }

    const meta = res.meta || res.pagination;
    const total = meta?.total_records ?? meta?.total ?? list.length;
    const page = meta?.page ?? params.page ?? 1;
    const limit = meta?.limit ?? params.limit ?? 10;

    return {
      plans: list,
      pagination: {
        total,
        page,
        limit,
        total_pages: meta?.total_pages ?? (Math.ceil(total / limit) || 1),
      },
    };
  },

  async getStats(): Promise<SubscriptionStats> {
    const res = await apiClient<ApiResponse<Partial<SubscriptionStats>>>('/subscriptions/stats', {
      showErrorToast: true,
    });
    const d = res.data || {};
    const inactive = d.inactive_plans ?? d.paused_plans ?? 0;
    return {
      total_plans: d.total_plans ?? 0,
      active_plans: d.active_plans ?? 0,
      inactive_plans: inactive,
      paused_plans: d.paused_plans ?? inactive,
      total_subscribers: d.total_subscribers ?? 0,
      monthly_recurring_revenue: d.monthly_recurring_revenue ?? 0,
    };
  },

  async getPlanById(id: number): Promise<SubscriptionPlan | null> {
    const res = await apiClient<ApiResponse<SubscriptionPlan>>(`/subscriptions/${id}`, {
      showErrorToast: true,
    });
    return res.data || null;
  },

  async createPlan(data: Partial<SubscriptionPlan>): Promise<SubscriptionPlan> {
    const res = await apiClient<ApiResponse<SubscriptionPlan>>('/subscriptions', {
      method: 'POST',
      body: JSON.stringify(data),
      showSuccessToast: true,
      showErrorToast: true,
    });
    return res.data!;
  },

  async updatePlan(id: number, data: Partial<SubscriptionPlan>): Promise<SubscriptionPlan> {
    const res = await apiClient<ApiResponse<SubscriptionPlan>>(`/subscriptions/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
      showSuccessToast: true,
      showErrorToast: true,
    });
    return res.data!;
  },

  async toggleStatus(id: number, is_active: boolean): Promise<void> {
    await apiClient(`/subscriptions/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ is_active }),
      showSuccessToast: true,
      showErrorToast: true,
    });
  },

  async deletePlan(id: number): Promise<void> {
    await apiClient(`/subscriptions/${id}`, {
      method: 'DELETE',
      showSuccessToast: true,
      showErrorToast: true,
    });
  },
};
