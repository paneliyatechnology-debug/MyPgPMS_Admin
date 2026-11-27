import { apiClient } from '@/lib/api-client';
import { Payment, PaymentStats, PaymentFilterParams } from '@/types/payment';
import { ApiResponse } from '@/types/auth';

interface RawBackendPayment {
  id: number;
  transaction_id?: string | null;
  receipt_no?: string | null;
  invoice_number?: string | null;
  title?: string | null;
  payment_type?: string | null;
  pg_id?: number;
  pg_name?: string | null;
  branch_id?: number | null;
  branch_name?: string | null;
  resident_id?: number;
  resident_name?: string | null;
  resident_email?: string | null;
  resident_phone?: string | null;
  resident?: {
    id?: number;
    name?: string | null;
    email?: string | null;
    phone?: string | null;
  };
  room_no?: string | null;
  room_number?: string | null;
  room_type?: string | null;
  bed_number?: string | null;
  building_name?: string | null;
  floor_name?: string | null;
  floor_number?: number | null;
  stay_id?: number | null;
  amount: number;
  paid_amount?: number;
  due_date: string;
  paid_at?: string | null;
  paid_date?: string | null;
  payment_method?: string | null;
  payment_method_details?: string | null;
  upi_id?: string | null;
  upi_ref_no?: string | null;
  image?: string | null;
  image_url?: string | null;
  payment_proof?: string | null;
  payment_proof_url?: string | null;
  billing_period?: {
    start?: string | null;
    end?: string | null;
  };
  breakdown?: {
    rent?: number;
    deposit?: number;
    security_deposit?: number;
    maintenance?: number;
    electricity?: number;
    other?: number;
    total?: number;
  };
  refund?: {
    amount?: number;
    reason?: string | null;
    refunded_at?: string | null;
  } | null;
  status: Payment['status'];
  notes?: string | null;
  created_at: string;
  updated_at: string;
}

function normalizePayment(p: RawBackendPayment): Payment {
  return {
    id: p.id,
    invoice_number: p.receipt_no || p.invoice_number || p.transaction_id || `#${p.id}`,
    title: p.title || null,
    payment_type: p.payment_type || null,
    pg_id: p.pg_id,
    pg_name: p.pg_name || p.branch_name || undefined,
    branch_id: p.branch_id ?? null,
    branch_name: p.branch_name || null,
    resident_id: p.resident?.id ?? p.resident_id,
    resident_name: p.resident?.name || p.resident_name || undefined,
    resident_email: p.resident?.email || p.resident_email || null,
    resident_phone: p.resident?.phone || p.resident_phone || null,
    room_number: p.room_no || p.room_number || undefined,
    room_type: p.room_type || null,
    bed_number: p.bed_number || null,
    building_name: p.building_name || null,
    floor_name: p.floor_name || null,
    floor_number: p.floor_number ?? null,
    stay_id: p.stay_id ?? null,
    amount: Number(p.amount) || 0,
    paid_amount: p.paid_amount !== undefined ? Number(p.paid_amount) || 0 : undefined,
    due_date: p.due_date,
    paid_date: p.paid_at || p.paid_date || null,
    payment_method: p.payment_method || null,
    payment_method_details: p.payment_method_details || null,
    upi_id: p.upi_id || null,
    upi_ref_no: p.upi_ref_no || null,
    payment_proof: p.image || p.payment_proof || null,
    payment_proof_url: p.image_url || p.payment_proof_url || null,
    transaction_id: p.transaction_id || null,
    billing_period: p.billing_period,
    breakdown: p.breakdown
      ? {
          rent: Number(p.breakdown.rent) || 0,
          deposit: Number(p.breakdown.deposit ?? p.breakdown.security_deposit) || 0,
          maintenance: Number(p.breakdown.maintenance) || 0,
          electricity: Number(p.breakdown.electricity) || 0,
          other: Number(p.breakdown.other) || 0,
          total: Number(p.breakdown.total ?? p.amount) || 0,
        }
      : undefined,
    refund: p.refund
      ? {
          amount: Number(p.refund.amount) || 0,
          reason: p.refund.reason || null,
          refunded_at: p.refund.refunded_at || null,
        }
      : null,
    status: p.status,
    notes: p.notes || null,
    created_at: p.created_at,
    updated_at: p.updated_at,
  };
}

interface RawPaymentStats {
  total_revenue?: number;
  collected?: number;
  total_collections?: number;
  pending_dues?: number;
  overdue?: number;
  overdue_amount?: number;
  total_refunded?: number;
  refunded_amount?: number;
  total_transactions?: number;
}

export const paymentService = {
  async getPayments(params: PaymentFilterParams = {}): Promise<{
    payments: Payment[];
    pagination: { total: number; page: number; limit: number; total_pages: number };
  }> {
    const queryParams = new URLSearchParams();
    if (params.page) queryParams.set('page', String(params.page));
    if (params.limit) queryParams.set('limit', String(params.limit));
    if (params.pg_id) queryParams.set('pg_id', String(params.pg_id));
    if (params.resident_id) queryParams.set('resident_id', String(params.resident_id));
    if (params.search) queryParams.set('search', params.search);
    if (params.status) queryParams.set('status', params.status);
    if (params.payment_method) queryParams.set('payment_method', params.payment_method);
    if (params.start_date) queryParams.set('start_date', params.start_date);
    if (params.end_date) queryParams.set('end_date', params.end_date);

    const res = await apiClient<ApiResponse<RawBackendPayment[] | { payments: RawBackendPayment[] }>>(
      `/payments?${queryParams.toString()}`,
      { showErrorToast: true }
    );

    const rawList = Array.isArray(res.data) ? res.data : res.data?.payments || [];
    const payments = rawList.map(normalizePayment);
    const meta = res.meta || res.pagination;
    const total = meta?.total_records ?? meta?.total ?? payments.length;
    const page = meta?.page ?? params.page ?? 1;
    const limit = meta?.limit ?? params.limit ?? 10;

    return {
      payments,
      pagination: {
        total,
        page,
        limit,
        total_pages: meta?.total_pages ?? (Math.ceil(total / limit) || 1),
      },
    };
  },

  async getStats(pgId?: string | number): Promise<PaymentStats> {
    const query = pgId && pgId !== 'all' ? `?pg_id=${encodeURIComponent(String(pgId))}` : '';
    const res = await apiClient<ApiResponse<RawPaymentStats>>(`/payments/stats${query}`, {
      showErrorToast: true,
    });
    const d = res.data || {};
    return {
      total_revenue: Number(d.total_revenue) || 0,
      total_collections: Number(d.collected ?? d.total_collections) || 0,
      pending_dues: Number(d.pending_dues) || 0,
      overdue_amount: Number(d.overdue ?? d.overdue_amount) || 0,
      refunded_amount: Number(d.total_refunded ?? d.refunded_amount) || 0,
      total_transactions: Number(d.total_transactions) || 0,
    };
  },

  async exportPayments(format: 'xlsx' | 'pdf', params: PaymentFilterParams = {}): Promise<void> {
    const queryParams = new URLSearchParams();
    queryParams.set('format', format);
    queryParams.set('download', 'true');
    if (params.pg_id && params.pg_id !== 'all') queryParams.set('pg_id', String(params.pg_id));
    if (params.status) queryParams.set('status', params.status);
    if (params.payment_method) queryParams.set('payment_method', params.payment_method);
    if (params.search) queryParams.set('search', params.search);
    if (params.start_date) queryParams.set('start_date', params.start_date);
    if (params.end_date) queryParams.set('end_date', params.end_date);

    const blob = await apiClient<Blob>(`/payments/export?${queryParams.toString()}`, {
      method: 'GET',
      skipCache: true,
      headers: {
        Accept:
          format === 'xlsx'
            ? 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
            : 'application/pdf',
      },
    });

    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `platform_payments_${new Date().toISOString().slice(0, 10)}.${format}`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },
};
