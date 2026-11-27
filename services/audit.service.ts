import { apiClient } from '@/lib/api-client';
import { AuditLog, AuditStats, AuditFilterParams, AuditActorOption } from '@/types/audit';
import { ApiResponse } from '@/types/auth';

interface RawAuditStats {
  total_logs?: number;
  total_activities?: number;
  total_actions_today?: number;
  today?: number;
  last_7_days?: number;
  last_7_days_activities?: number;
  last_30_days?: number;
  last_30_days_activities?: number;
  top_active_module?: string | null;
  modules?: Record<string, number>;
  actions?: Record<string, number>;
  users?: AuditActorOption[];
}

export const auditService = {
  async getLogs(params: AuditFilterParams = {}): Promise<{
    logs: AuditLog[];
    pagination: { total: number; page: number; limit: number; total_pages: number };
  }> {
    const queryParams = new URLSearchParams();
    if (params.pg_id && params.pg_id !== 'all') queryParams.set('pg_id', String(params.pg_id));
    if (params.page) queryParams.set('page', String(params.page));
    if (params.limit) queryParams.set('limit', String(params.limit));
    if (params.search) queryParams.set('search', params.search);
    if (params.module) queryParams.set('module', params.module);
    if (params.action) queryParams.set('action', params.action);
    if (params.user_id) queryParams.set('user_id', String(params.user_id));
    else if (params.user) queryParams.set('user', params.user);
    if (params.start_date) queryParams.set('start_date', params.start_date);
    if (params.end_date) queryParams.set('end_date', params.end_date);

    const res = await apiClient<
      ApiResponse<AuditLog[] | { audits?: AuditLog[]; logs?: AuditLog[] }>
    >(`/audits?${queryParams.toString()}`, { showErrorToast: true });

    let logs: AuditLog[] = [];
    if (Array.isArray(res.data)) {
      logs = res.data;
    } else if (res.data && typeof res.data === 'object') {
      logs = res.data.audits || res.data.logs || [];
    }

    const meta = res.meta || res.pagination;
    const total = meta?.total_records ?? meta?.total ?? logs.length;
    const page = meta?.page ?? params.page ?? 1;
    const limit = meta?.limit ?? params.limit ?? 10;

    return {
      logs,
      pagination: {
        total,
        page,
        limit,
        total_pages: meta?.total_pages ?? (Math.ceil(total / limit) || 1),
      },
    };
  },

  async getStats(pgId?: string | number): Promise<AuditStats> {
    const query = pgId && pgId !== 'all' ? `?pg_id=${encodeURIComponent(String(pgId))}` : '';
    const res = await apiClient<ApiResponse<RawAuditStats>>(`/audits/stats${query}`, {
      showErrorToast: true,
    });
    const d = res.data || {};
    return {
      total_logs: Number(d.total_logs ?? d.total_activities) || 0,
      total_actions_today: Number(d.total_actions_today ?? d.today) || 0,
      last_7_days: Number(d.last_7_days ?? d.last_7_days_activities) || 0,
      last_30_days: Number(d.last_30_days ?? d.last_30_days_activities) || 0,
      top_active_module: d.top_active_module || '—',
      modules: d.modules || {},
      actions: d.actions || {},
      users: Array.isArray(d.users) ? d.users : [],
    };
  },

  async exportLogs(format: 'xlsx' | 'pdf', params: AuditFilterParams = {}): Promise<void> {
    const queryParams = new URLSearchParams();
    queryParams.set('format', format);
    queryParams.set('download', 'true');
    if (params.pg_id && params.pg_id !== 'all') queryParams.set('pg_id', String(params.pg_id));
    if (params.search) queryParams.set('search', params.search);
    if (params.module) queryParams.set('module', params.module);
    if (params.action) queryParams.set('action', params.action);
    if (params.user_id) queryParams.set('user_id', String(params.user_id));
    else if (params.user) queryParams.set('user', params.user);
    if (params.start_date) queryParams.set('start_date', params.start_date);
    if (params.end_date) queryParams.set('end_date', params.end_date);

    const blob = await apiClient<Blob>(`/audits/export?${queryParams.toString()}`, {
      method: 'GET',
      skipCache: true,
    });

    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `audit_logs_${new Date().toISOString().slice(0, 10)}.${format}`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },
};
