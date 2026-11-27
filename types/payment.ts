export interface PaymentBreakdown {
  rent: number;
  deposit: number;
  security_deposit?: number;
  maintenance: number;
  electricity: number;
  other: number;
  total: number;
}

export interface PaymentRefundInfo {
  amount: number;
  reason?: string | null;
  refunded_at?: string | null;
}

export interface Payment {
  id: number;
  invoice_number?: string;
  title?: string | null;
  payment_type?: string | null;
  pg_id?: number;
  pg_name?: string;
  branch_id?: number | null;
  branch_name?: string | null;
  resident_id?: number;
  resident_name?: string;
  resident_email?: string | null;
  resident_phone?: string | null;
  room_number?: string;
  room_type?: string | null;
  bed_number?: string | null;
  building_name?: string | null;
  floor_name?: string | null;
  floor_number?: number | null;
  stay_id?: number | null;
  amount: number;
  paid_amount?: number;
  due_date: string;
  paid_date?: string | null;
  payment_method?: 'cash' | 'upi' | 'card' | 'bank_transfer' | 'online' | string | null;
  payment_method_details?: string | null;
  upi_id?: string | null;
  upi_ref_no?: string | null;
  payment_proof?: string | null;
  payment_proof_url?: string | null;
  transaction_id?: string | null;
  billing_period?: {
    start?: string | null;
    end?: string | null;
  };
  breakdown?: PaymentBreakdown;
  refund?: PaymentRefundInfo | null;
  status: 'paid' | 'pending' | 'overdue' | 'refunded' | 'cancelled' | string;
  notes?: string | null;
  created_at: string;
  updated_at: string;
}

export interface PaymentStats {
  total_revenue: number;
  total_collections: number;
  pending_dues: number;
  overdue_amount: number;
  refunded_amount: number;
  total_transactions: number;
}

export interface PaymentFilterParams {
  page?: number;
  limit?: number;
  pg_id?: number | string;
  resident_id?: number | string;
  search?: string;
  status?: string;
  payment_method?: string;
  start_date?: string;
  end_date?: string;
}
