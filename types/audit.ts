export interface AuditLog {
  id: number;
  sr_no?: number;
  user_id?: number | null;
  user?: string;
  user_name: string;
  user_email?: string | null;
  role?: string | null;
  action: string;
  action_code?: string;
  module: string;
  module_code?: string;
  details?: string;
  description?: string;
  timestamp?: string;
  created_at_formatted?: string;
  entity_type?: string | null;
  entity_id?: string | number | null;
  branch_id?: number | null;
  branch_name?: string | null;
  pg_id?: number | null;
  pg_name?: string | null;
  record_id?: string | number | null;
  old_values?: Record<string, unknown> | null;
  new_values?: Record<string, unknown> | null;
  user_agent?: string | null;
  created_at: string;
}

export interface AuditActorOption {
  id: number | null;
  value: string;
  name: string;
}

export interface AuditStats {
  total_logs: number;
  total_actions_today: number;
  last_7_days: number;
  last_30_days: number;
  top_active_module: string;
  modules: Record<string, number>;
  actions: Record<string, number>;
  users: AuditActorOption[];
}

export interface AuditFilterParams {
  pg_id?: string | number;
  page?: number;
  limit?: number;
  search?: string;
  module?: string;
  action?: string;
  user?: string;
  user_id?: string | number;
  start_date?: string;
  end_date?: string;
}
