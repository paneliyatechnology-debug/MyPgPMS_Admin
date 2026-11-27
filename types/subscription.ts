export interface SubscriptionPlan {
  id: number;
  pg_id?: number | null;
  pg_name?: string | null;
  name: string;
  plan_type: 'monthly' | 'quarterly' | 'yearly';
  price: number;
  duration: string;
  description: string | null;
  features: string[] | string | null;
  is_active: boolean | number;
  status?: string;
  subscribers_count?: number;
  created_at: string;
  updated_at: string;
}

export interface SubscriptionStats {
  total_plans: number;
  active_plans: number;
  inactive_plans: number;
  paused_plans: number;
  total_subscribers: number;
  monthly_recurring_revenue: number;
}

export interface SubscriptionFilterParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  plan_type?: string;
  pg_id?: number | string;
}
